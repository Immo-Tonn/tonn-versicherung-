// Speicherung der Terminanfragen in SQLite (eingebautes node:sqlite, keine zusätzliche Bibliothek, kein externer Dienst).
// Die Datei liegt auf einem dauerhaften Docker-Volume (TERMIN_DB_PATH, Standard /data/termin.sqlite; lokal ./.data/termin.sqlite).
import { randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import type { DatabaseSync as Db } from "node:sqlite";
import { ADMIN_SCHEMA } from "../admin/account.ts";
import { MEETING_TYPES, TERMIN_CONFIG, TIME_ZONE, type MeetingType } from "./config.ts";
import { holdUntil } from "./hold.ts";
import { readSettings } from "./settings.ts";
import { addDays, conflicts, utcToZoned, zonedToUtc, type Busy } from "./slots.ts";

export type Status = "wartet_auf_bestaetigung" | "bestaetigt" | "abgelaufen" | "abgesagt" | "verschoben";

export type Termin = {
  id: string;
  created_at: number;
  status: Status;
  start_utc: number;
  end_utc: number;
  /** leer bei von Hand eingetragenen Terminen ohne Art */
  type: MeetingType | "";
  name: string;
  phone: string;
  email: string;
  comment: string;
  ui_locale: string;
  decided_at: number | null;
  reminder_sent: number;
  note: string;
  /** Prüfwert der IP-Adresse, nur während der Reservierung */
  ip_hash: string;
  confirmation_sent: number;
  office_sent: number;
  /** "web" = über die Website, "manual" = im internen Bereich eingetragen */
  source: string;
  /** Ende der Reservierung (nur Status wartet_auf_bestaetigung) */
  hold_until: number;
  /** "kunde" = über den Link in der E-Mail abgesagt */
  cancelled_by: string;
};

type Row = Record<string, unknown>;

let db: Db | null = null;

/** Pfad der Datenbankdatei (":memory:" in Tests) */
export const dbPath = () => process.env.TERMIN_DB_PATH ?? (process.env.NODE_ENV === "production" ? "/data/termin.sqlite" : ".data/termin.sqlite");

function open(): Db {
  if (db) return db;
  const getBuiltin = (process as unknown as { getBuiltinModule?: (id: string) => unknown }).getBuiltinModule;
  const sqlite = getBuiltin?.("node:sqlite") as typeof import("node:sqlite") | undefined;
  if (!sqlite) throw new Error("node:sqlite nicht verfügbar (Node.js 22.13 oder neuer; lokal ältere Versionen mit --experimental-sqlite)");
  const path = dbPath();
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  const d = new sqlite.DatabaseSync(path);
  d.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS termin (
      id TEXT PRIMARY KEY,
      created_at INTEGER NOT NULL,
      status TEXT NOT NULL,
      start_utc INTEGER NOT NULL,
      end_utc INTEGER NOT NULL,
      type TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      comment TEXT NOT NULL DEFAULT '',
      ui_locale TEXT NOT NULL DEFAULT 'de',
      decided_at INTEGER,
      reminder_sent INTEGER NOT NULL DEFAULT 0,
      note TEXT NOT NULL DEFAULT '',
      ip_hash TEXT NOT NULL DEFAULT '',
      confirmation_sent INTEGER NOT NULL DEFAULT 0,
      office_sent INTEGER NOT NULL DEFAULT 0,
      source TEXT NOT NULL DEFAULT 'web',
      hold_until INTEGER NOT NULL DEFAULT 0,
      cancelled_by TEXT NOT NULL DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS block (
      id TEXT PRIMARY KEY,
      created_at INTEGER NOT NULL,
      start_utc INTEGER NOT NULL,
      end_utc INTEGER NOT NULL,
      kind TEXT NOT NULL,
      note TEXT NOT NULL DEFAULT '',
      series_id TEXT NOT NULL DEFAULT ''
    );
    CREATE INDEX IF NOT EXISTS block_start ON block (start_utc);
    CREATE TABLE IF NOT EXISTS setting (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    ${ADMIN_SCHEMA}
    CREATE INDEX IF NOT EXISTS termin_start ON termin (start_utc);
    CREATE INDEX IF NOT EXISTS termin_status ON termin (status);
  `);
  const columns = (d.prepare("PRAGMA table_info(termin)").all() as Row[]).map((c) => c.name);
  if (!columns.includes("source")) d.exec("ALTER TABLE termin ADD COLUMN source TEXT NOT NULL DEFAULT 'web'");
  if (!columns.includes("hold_until")) d.exec("ALTER TABLE termin ADD COLUMN hold_until INTEGER NOT NULL DEFAULT 0");
  if (!columns.includes("cancelled_by")) d.exec("ALTER TABLE termin ADD COLUMN cancelled_by TEXT NOT NULL DEFAULT ''");
  db = d;
  return d;
}

/** nur für Tests */
export function closeStore() {
  db?.close();
  db = null;
}

export const getDb = () => open();

export const newId = () => randomBytes(18).toString("base64url"); // 24 Zeichen

/** Belegte Zeiträume im Bereich [from, to] (UTC ms): bestätigte Termine und noch laufende Reservierungen. Abgelaufene Reservierungen zählen nicht mehr. */
export function busyIntervals(from: number, to: number, now = Date.now(), exceptId = ""): Busy[] {
  const d = open();
  const appointments = d
    .prepare("SELECT start_utc, end_utc FROM termin WHERE start_utc <= ? AND end_utc >= ? AND id <> ? AND (status = 'bestaetigt' OR (status = 'wartet_auf_bestaetigung' AND hold_until > ?))")
    .all(to, from, exceptId, now) as Row[];
  const blocks = d.prepare("SELECT start_utc, end_utc FROM block WHERE start_utc <= ? AND end_utc >= ?").all(to, from) as Row[];
  return [...appointments.map((r) => ({ start: Number(r.start_utc), end: Number(r.end_utc) })), ...blocks.map((r) => ({ start: Number(r.start_utc), end: Number(r.end_utc), exact: true }))];
}

export type NewTermin = Pick<Termin, "start_utc" | "name" | "phone" | "email" | "comment" | "ui_locale"> & { type: MeetingType; ip_hash?: string };

export type CreateResult = { ok: true; termin: Termin } | { ok: false; reason: "taken" | "too_many" | "too_soon" };

function transaction<R>(run: (d: Db) => R): R {
  const d = open();
  d.exec("BEGIN IMMEDIATE");
  try {
    const r = run(d);
    d.exec("COMMIT");
    return r;
  } catch (e) {
    try {
      d.exec("ROLLBACK");
    } catch {}
    throw e;
  }
}

const around = (start: number, end: number) => [start - 86_400_000, end + 86_400_000] as const;

/**
 * Legt eine Reservierung an – atomar: Limits, Prüfung auf Überschneidung (inkl. Pause) und Einfügen in einer Transaktion,
 * damit zwei gleichzeitige Anfragen denselben Zeitraum nicht beide bekommen.
 */
export function createTermin(input: NewTermin, now = Date.now(), validateFree?: (busy: Busy[]) => boolean): CreateResult {
  const end = input.start_utc + MEETING_TYPES[input.type].minutes * 60_000;
  const ipHash = input.ip_hash ?? "";
  const id = newId();
  const settings = readSettings(open());
  const until = holdUntil(now, input.start_utc, settings.holdMinutes);
  if (until === null) return { ok: false, reason: "too_soon" }; // zu kurzfristig: nie eine schon abgelaufene Reservierung anlegen
  const result = transaction<"ok" | "taken" | "too_many">((d) => {
    const holds = (where: string, value: string) =>
      Number((d.prepare(`SELECT COUNT(*) AS n FROM termin WHERE ${where} AND status = 'wartet_auf_bestaetigung' AND hold_until > ?`).get(value, now) as Row).n);
    if (holds("lower(email) = lower(?)", input.email) >= TERMIN_CONFIG.maxHolds) return "too_many";
    if (ipHash && holds("ip_hash = ?", ipHash) >= TERMIN_CONFIG.maxHolds) return "too_many";
    const busy = busyIntervals(...around(input.start_utc, end), now);
    if (conflicts(input.start_utc, end, busy, settings.bufferMinutes) || (validateFree && !validateFree(busy))) return "taken";
    d.prepare(
      "INSERT INTO termin (id, created_at, status, start_utc, end_utc, type, name, phone, email, comment, ui_locale, ip_hash, hold_until) VALUES (?, ?, 'wartet_auf_bestaetigung', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ).run(id, now, input.start_utc, end, input.type, input.name, input.phone, input.email, input.comment, input.ui_locale, ipHash, until);
    return "ok";
  });
  return result === "ok" ? { ok: true, termin: getTermin(id)! } : { ok: false, reason: result };
}

export type ConfirmState = "ok" | "already" | "expired" | "taken" | "inactive" | "invalid";

/** Reservierung -> bestätigt. Wirkt genau einmal; ein zweiter Aufruf meldet "already". */
export function confirmHold(id: string, now = Date.now()): ConfirmState {
  return transaction<ConfirmState>((d) => {
    const t = getTermin(id);
    if (!t) return "invalid";
    if (t.status === "bestaetigt") return "already";
    if (t.status === "abgesagt" || t.status === "verschoben") return "inactive";
    if (t.status !== "wartet_auf_bestaetigung" || t.hold_until <= now) return "expired";
    if (conflicts(t.start_utc, t.end_utc, busyIntervals(...around(t.start_utc, t.end_utc), now, id), readSettings(d).bufferMinutes)) return "taken";
    d.prepare("UPDATE termin SET status = 'bestaetigt', decided_at = ?, ip_hash = '' WHERE id = ?").run(now, id);
    return "ok";
  });
}

export type ManualTermin = Pick<Termin, "start_utc" | "type" | "name" | "phone" | "email" | "comment"> & { minutes: number };

/** Im internen Bereich eingetragener Termin: sofort bestätigt. Abgelehnt nur bei echter Überschneidung mit einem anderen Termin. */
export function createManual(input: ManualTermin, now = Date.now()): { ok: true; termin: Termin } | { ok: false; reason: "taken" } {
  const end = input.start_utc + input.minutes * 60_000;
  const id = newId();
  const ok = transaction((d) => {
    const busy = busyIntervals(...around(input.start_utc, end), now).filter((b) => !b.exact);
    if (conflicts(input.start_utc, end, busy, 0)) return false;
    d.prepare(
      "INSERT INTO termin (id, created_at, status, start_utc, end_utc, type, name, phone, email, comment, ui_locale, source, decided_at, office_sent, confirmation_sent) VALUES (?, ?, 'bestaetigt', ?, ?, ?, ?, ?, ?, ?, 'de', 'manual', ?, 1, ?)",
    ).run(id, now, input.start_utc, end, input.type, input.name, input.phone, input.email, input.comment, now, input.email ? 0 : 1);
    return true;
  });
  return ok ? { ok: true, termin: getTermin(id)! } : { ok: false, reason: "taken" };
}

/** Termine, die den Zeitraum [from, to) berühren, nach Beginn sortiert */
export function listTermine(from: number, to: number, now = Date.now(), withCancelled = false): Termin[] {
  const cancelled = withCancelled ? " OR status IN ('abgesagt', 'verschoben')" : "";
  const rows = open()
    .prepare(`SELECT * FROM termin WHERE end_utc > ? AND start_utc < ? AND (status = 'bestaetigt' OR (status = 'wartet_auf_bestaetigung' AND hold_until > ?)${cancelled}) ORDER BY start_utc`)
    .all(from, to, now) as Row[];
  return rows.map(toTermin);
}

/** Vergangene Termine (auch abgesagte), neueste zuerst */
export function listPast(now = Date.now()): Termin[] {
  const rows = open().prepare("SELECT * FROM termin WHERE end_utc <= ? AND status IN ('bestaetigt', 'abgesagt', 'verschoben') ORDER BY start_utc DESC LIMIT 200").all(now) as Row[];
  return rows.map(toTermin);
}

const toTermin = (r: Row): Termin => ({ ...(r as unknown as Termin), created_at: Number(r.created_at), start_utc: Number(r.start_utc), end_utc: Number(r.end_utc), reminder_sent: Number(r.reminder_sent), confirmation_sent: Number(r.confirmation_sent), office_sent: Number(r.office_sent), hold_until: Number(r.hold_until), decided_at: r.decided_at == null ? null : Number(r.decided_at) });

export function getTermin(id: string): Termin | null {
  const r = open().prepare("SELECT * FROM termin WHERE id = ?").get(id) as Row | undefined;
  return r ? toTermin(r) : null;
}

/** Büro sagt einen bestätigten Termin ab oder bittet um eine neue Zeit; der Zeitraum wird wieder buchbar. Gibt false zurück, wenn nicht (mehr) bestätigt. */
export function cancelTermin(id: string, status: "abgesagt" | "verschoben", note = "", now = Date.now()): boolean {
  const r = open().prepare("UPDATE termin SET status = ?, decided_at = ?, note = ? WHERE id = ? AND status = 'bestaetigt'").run(status, now, note, id);
  return Number(r.changes) === 1;
}

/** Absage durch den Kunden: nur bestätigt und noch nicht begonnen, wirkt genau einmal. Die beiden Nachrichten dazu gelten als noch offen. */
export function cancelByCustomer(id: string, now = Date.now()): boolean {
  const r = open()
    .prepare("UPDATE termin SET status = 'abgesagt', cancelled_by = 'kunde', decided_at = ?, office_sent = 0, confirmation_sent = CASE WHEN email = '' THEN 1 ELSE 0 END WHERE id = ? AND status = 'bestaetigt' AND start_utc > ?")
    .run(now, id, now);
  return Number(r.changes) === 1;
}

export function markSent(id: string, what: "confirmation_sent" | "office_sent") {
  open().prepare(`UPDATE termin SET ${what} = 1 WHERE id = ?`).run(id);
}

/** Künftige Termine (bestätigt oder vom Kunden abgesagt), bei denen eine E-Mail noch nicht versendet werden konnte */
export function unsentMails(now = Date.now()): Termin[] {
  const rows = open().prepare("SELECT * FROM termin WHERE (status = 'bestaetigt' OR cancelled_by = 'kunde') AND start_utc > ? AND (confirmation_sent = 0 OR office_sent = 0)").all(now) as Row[];
  return rows.map(toTermin);
}

/** Zeitpunkt der Erinnerung: am Tag vor dem Termin um 09:00 deutscher Ortszeit */
export const reminderAt = (startMs: number) => zonedToUtc(addDays(utcToZoned(startMs, TIME_ZONE).date, -1), TERMIN_CONFIG.reminderTime, TIME_ZONE);

/** Fällige Erinnerungen: bestätigt, noch nicht erinnert, Zeitpunkt erreicht und Termin noch nicht begonnen. Auch kurzfristig eingetragene Termine. */
export function dueReminders(now = Date.now()): Termin[] {
  const rows = open()
    .prepare("SELECT * FROM termin WHERE status = 'bestaetigt' AND reminder_sent = 0 AND email <> '' AND start_utc > ? AND start_utc <= ? ORDER BY start_utc")
    .all(now, now + 48 * 3_600_000) as Row[];
  return rows.map(toTermin).filter((t) => reminderAt(t.start_utc) <= now);
}

/** Sammelmail an Andreas Tonn für sich beanspruchen (je Art und Tag genau einmal, atomar). */
export function claimDigest(key: string, now = Date.now()): boolean {
  return Number(open().prepare("INSERT OR IGNORE INTO setting (key, value) VALUES (?, ?)").run(`digest:${key}`, String(now)).changes) === 1;
}

/** Versand der Sammelmail fehlgeschlagen: beim nächsten Lauf erneut versuchen */
export function releaseDigest(key: string) {
  open().prepare("DELETE FROM setting WHERE key = ?").run(`digest:${key}`);
}

/** Erinnerung vor dem Versand für sich beanspruchen (eine Anweisung, also atomar): nur ein Lauf bzw. eine Instanz bekommt true. */
export function claimReminder(id: string, now = Date.now()): boolean {
  const r = open().prepare("UPDATE termin SET reminder_sent = 1 WHERE id = ? AND reminder_sent = 0 AND status = 'bestaetigt' AND start_utc > ?").run(id, now);
  return Number(r.changes) === 1;
}

/** Versand fehlgeschlagen: beim nächsten Lauf erneut versuchen */
export function releaseReminder(id: string) {
  open().prepare("UPDATE termin SET reminder_sent = 0 WHERE id = ?").run(id);
}

/** Nicht rechtzeitig bestätigte Reservierungen werden "abgelaufen" (der Prüfwert der IP-Adresse wird dabei gelöscht). Liefert die Anzahl. */
export function expireHolds(now = Date.now()): number {
  return Number(open().prepare("UPDATE termin SET status = 'abgelaufen', ip_hash = '' WHERE status = 'wartet_auf_bestaetigung' AND hold_until <= ?").run(now).changes);
}

/** Löscht Anfragen nach Ablauf der Aufbewahrungsfrist (ab dem späteren von Terminende und Anfragedatum). Liefert die Anzahl. */
export function purgeOld(now = Date.now()): number {
  const d = new Date(now);
  d.setUTCMonth(d.getUTCMonth() - TERMIN_CONFIG.retentionMonths);
  const cutoff = d.getTime();
  return Number(open().prepare("DELETE FROM termin WHERE MAX(created_at, end_utc) < ?").run(cutoff).changes);
}

/** Reservierung entfernen (z. B. wenn die E-Mail mit dem Bestätigungslink nicht versendet werden konnte) */
export function deleteTermin(id: string) {
  open().prepare("DELETE FROM termin WHERE id = ?").run(id);
}
