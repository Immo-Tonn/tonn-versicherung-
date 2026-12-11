// Speicherung der Terminanfragen in SQLite (eingebautes node:sqlite, keine zusätzliche Bibliothek, kein externer Dienst).
// Die Datei liegt auf einem dauerhaften Docker-Volume (TERMIN_DB_PATH, Standard /data/termin.sqlite; lokal ./.data/termin.sqlite).
import { randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import type { DatabaseSync as Db } from "node:sqlite";
import { HOLD_MINUTES, MEETING_TYPES, TERMIN_CONFIG, type MeetingType } from "./config.ts";
import { conflicts, type Busy } from "./slots.ts";

export type Status = "wartet_auf_bestaetigung" | "bestaetigt" | "abgelaufen" | "abgesagt" | "verschoben";

export type Termin = {
  id: string;
  created_at: number;
  status: Status;
  start_utc: number;
  end_utc: number;
  type: MeetingType;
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
};

type Row = Record<string, unknown>;

let db: Db | null = null;

function open(): Db {
  if (db) return db;
  const getBuiltin = (process as unknown as { getBuiltinModule?: (id: string) => unknown }).getBuiltinModule;
  const sqlite = getBuiltin?.("node:sqlite") as typeof import("node:sqlite") | undefined;
  if (!sqlite) throw new Error("node:sqlite nicht verfügbar (Node.js 22.13 oder neuer; lokal ältere Versionen mit --experimental-sqlite)");
  const path = process.env.TERMIN_DB_PATH ?? (process.env.NODE_ENV === "production" ? "/data/termin.sqlite" : ".data/termin.sqlite");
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
      office_sent INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS termin_start ON termin (start_utc);
    CREATE INDEX IF NOT EXISTS termin_status ON termin (status);
  `);
  db = d;
  return d;
}

/** nur für Tests */
export function closeStore() {
  db?.close();
  db = null;
}

export const newId = () => randomBytes(18).toString("base64url"); // 24 Zeichen

export const holdMs = () => HOLD_MINUTES * 60_000;

/** Belegte Zeiträume im Bereich [from, to] (UTC ms): bestätigte Termine und noch laufende Reservierungen. Abgelaufene Reservierungen zählen nicht mehr. */
export function busyIntervals(from: number, to: number, now = Date.now(), exceptId = ""): Busy[] {
  const rows = open()
    .prepare("SELECT start_utc, end_utc FROM termin WHERE start_utc <= ? AND end_utc >= ? AND id <> ? AND (status = 'bestaetigt' OR (status = 'wartet_auf_bestaetigung' AND created_at > ?))")
    .all(to, from, exceptId, now - holdMs()) as Row[];
  return rows.map((r) => ({ start: Number(r.start_utc), end: Number(r.end_utc) }));
}

export type NewTermin = Pick<Termin, "start_utc" | "type" | "name" | "phone" | "email" | "comment" | "ui_locale"> & { ip_hash?: string };

export type CreateResult = { ok: true; termin: Termin } | { ok: false; reason: "taken" | "too_many" };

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

const around = (start: number, end: number) => [start - TERMIN_CONFIG.bufferMinutes * 60_000 - 86_400_000, end + TERMIN_CONFIG.bufferMinutes * 60_000 + 86_400_000] as const;

/**
 * Legt eine Reservierung an – atomar: Limits, Prüfung auf Überschneidung (inkl. Pause) und Einfügen in einer Transaktion,
 * damit zwei gleichzeitige Anfragen denselben Zeitraum nicht beide bekommen.
 */
export function createTermin(input: NewTermin, now = Date.now(), validateFree?: (busy: Busy[]) => boolean): CreateResult {
  const end = input.start_utc + MEETING_TYPES[input.type].minutes * 60_000;
  const ipHash = input.ip_hash ?? "";
  const id = newId();
  const result = transaction<"ok" | "taken" | "too_many">((d) => {
    const holds = (where: string, value: string) =>
      Number((d.prepare(`SELECT COUNT(*) AS n FROM termin WHERE ${where} AND status = 'wartet_auf_bestaetigung' AND created_at > ?`).get(value, now - holdMs()) as Row).n);
    if (holds("lower(email) = lower(?)", input.email) >= TERMIN_CONFIG.maxHolds) return "too_many";
    if (ipHash && holds("ip_hash = ?", ipHash) >= TERMIN_CONFIG.maxHolds) return "too_many";
    const busy = busyIntervals(...around(input.start_utc, end), now);
    if (conflicts(input.start_utc, end, busy, TERMIN_CONFIG.bufferMinutes) || (validateFree && !validateFree(busy))) return "taken";
    d.prepare(
      "INSERT INTO termin (id, created_at, status, start_utc, end_utc, type, name, phone, email, comment, ui_locale, ip_hash) VALUES (?, ?, 'wartet_auf_bestaetigung', ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ).run(id, now, input.start_utc, end, input.type, input.name, input.phone, input.email, input.comment, input.ui_locale, ipHash);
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
    if (t.status !== "wartet_auf_bestaetigung" || t.created_at <= now - holdMs()) return "expired";
    if (conflicts(t.start_utc, t.end_utc, busyIntervals(...around(t.start_utc, t.end_utc), now, id), TERMIN_CONFIG.bufferMinutes)) return "taken";
    d.prepare("UPDATE termin SET status = 'bestaetigt', decided_at = ?, ip_hash = '' WHERE id = ?").run(now, id);
    return "ok";
  });
}

const toTermin = (r: Row): Termin => ({ ...(r as unknown as Termin), created_at: Number(r.created_at), start_utc: Number(r.start_utc), end_utc: Number(r.end_utc), reminder_sent: Number(r.reminder_sent), confirmation_sent: Number(r.confirmation_sent), office_sent: Number(r.office_sent), decided_at: r.decided_at == null ? null : Number(r.decided_at) });

export function getTermin(id: string): Termin | null {
  const r = open().prepare("SELECT * FROM termin WHERE id = ?").get(id) as Row | undefined;
  return r ? toTermin(r) : null;
}

/** Büro sagt einen bestätigten Termin ab oder bittet um eine neue Zeit; der Zeitraum wird wieder buchbar. Gibt false zurück, wenn nicht (mehr) bestätigt. */
export function cancelTermin(id: string, status: "abgesagt" | "verschoben", note = "", now = Date.now()): boolean {
  const r = open().prepare("UPDATE termin SET status = ?, decided_at = ?, note = ? WHERE id = ? AND status = 'bestaetigt'").run(status, now, note, id);
  return Number(r.changes) === 1;
}

export function markSent(id: string, what: "confirmation_sent" | "office_sent") {
  open().prepare(`UPDATE termin SET ${what} = 1 WHERE id = ?`).run(id);
}

/** Bestätigte künftige Termine, bei denen eine E-Mail noch nicht versendet werden konnte */
export function unsentMails(now = Date.now()): Termin[] {
  const rows = open().prepare("SELECT * FROM termin WHERE status = 'bestaetigt' AND start_utc > ? AND (confirmation_sent = 0 OR office_sent = 0)").all(now) as Row[];
  return rows.map(toTermin);
}

/** Bestätigte Termine, an die in den nächsten `hours` Stunden erinnert werden soll */
export function dueReminders(now = Date.now()): Termin[] {
  const rows = open()
    .prepare("SELECT * FROM termin WHERE status = 'bestaetigt' AND reminder_sent = 0 AND start_utc > ? AND start_utc <= ?")
    .all(now, now + TERMIN_CONFIG.reminderHoursBefore * 3_600_000) as Row[];
  return rows.map(toTermin);
}

export function markReminderSent(id: string) {
  open().prepare("UPDATE termin SET reminder_sent = 1 WHERE id = ?").run(id);
}

/** Nicht rechtzeitig bestätigte Reservierungen werden "abgelaufen" (der Prüfwert der IP-Adresse wird dabei gelöscht). Liefert die Anzahl. */
export function expireHolds(now = Date.now()): number {
  return Number(open().prepare("UPDATE termin SET status = 'abgelaufen', ip_hash = '' WHERE status = 'wartet_auf_bestaetigung' AND created_at <= ?").run(now - holdMs()).changes);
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
