// Speicherung der Terminanfragen in SQLite (eingebautes node:sqlite, keine zusätzliche Bibliothek, kein externer Dienst).
// Die Datei liegt auf einem dauerhaften Docker-Volume (TERMIN_DB_PATH, Standard /data/termin.sqlite; lokal ./.data/termin.sqlite).
import { randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import type { DatabaseSync as Db } from "node:sqlite";
import { MEETING_TYPES, TERMIN_CONFIG, type MeetingType } from "./config.ts";
import { conflicts, type Busy } from "./slots.ts";

export type Status = "angefragt" | "bestaetigt" | "abgelehnt" | "alternativ" | "abgelaufen";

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
      note TEXT NOT NULL DEFAULT ''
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

const pendingMs = () => TERMIN_CONFIG.pendingHours * 3_600_000;

/** Belegte Zeiträume: bestätigt oder angefragt (noch nicht abgelaufen) im Bereich [from, to] (UTC ms) */
export function busyIntervals(from: number, to: number, now = Date.now()): Busy[] {
  const rows = open()
    .prepare("SELECT start_utc, end_utc FROM termin WHERE start_utc <= ? AND end_utc >= ? AND (status = 'bestaetigt' OR (status = 'angefragt' AND created_at > ?))")
    .all(to, from, now - pendingMs()) as Row[];
  return rows.map((r) => ({ start: Number(r.start_utc), end: Number(r.end_utc) }));
}

export type NewTermin = Omit<Termin, "id" | "created_at" | "status" | "end_utc" | "decided_at" | "reminder_sent" | "note">;

export type CreateResult = { ok: true; termin: Termin } | { ok: false; reason: "taken" | "too_many" };

/**
 * Legt eine Anfrage an – atomar: Prüfung auf Überschneidung (inkl. Pause) und Einfügen in einer Transaktion,
 * damit zwei gleichzeitige Anfragen denselben Zeitraum nicht beide bekommen.
 */
export function createTermin(input: NewTermin, now = Date.now(), validateFree?: (busy: Busy[]) => boolean): CreateResult {
  const d = open();
  const minutes = MEETING_TYPES[input.type].minutes;
  const end = input.start_utc + minutes * 60_000;
  d.exec("BEGIN IMMEDIATE");
  try {
    const open_ = d
      .prepare("SELECT COUNT(*) AS n FROM termin WHERE lower(email) = lower(?) AND status = 'angefragt' AND created_at > ?")
      .get(input.email, now - pendingMs()) as Row;
    if (Number(open_.n) >= TERMIN_CONFIG.maxOpenPerEmail) {
      d.exec("ROLLBACK");
      return { ok: false, reason: "too_many" };
    }
    const buf = TERMIN_CONFIG.bufferMinutes * 60_000;
    const busy = busyIntervals(input.start_utc - buf - 86_400_000, end + buf + 86_400_000, now);
    if (conflicts(input.start_utc, end, busy, TERMIN_CONFIG.bufferMinutes) || (validateFree && !validateFree(busy))) {
      d.exec("ROLLBACK");
      return { ok: false, reason: "taken" };
    }
    const id = newId();
    d.prepare(
      "INSERT INTO termin (id, created_at, status, start_utc, end_utc, type, name, phone, email, comment, ui_locale) VALUES (?, ?, 'angefragt', ?, ?, ?, ?, ?, ?, ?, ?)",
    ).run(id, now, input.start_utc, end, input.type, input.name, input.phone, input.email, input.comment, input.ui_locale);
    d.exec("COMMIT");
    return { ok: true, termin: getTermin(id)! };
  } catch (e) {
    try {
      d.exec("ROLLBACK");
    } catch {}
    throw e;
  }
}

const toTermin = (r: Row): Termin => ({ ...(r as unknown as Termin), created_at: Number(r.created_at), start_utc: Number(r.start_utc), end_utc: Number(r.end_utc), reminder_sent: Number(r.reminder_sent), decided_at: r.decided_at == null ? null : Number(r.decided_at) });

export function getTermin(id: string): Termin | null {
  const r = open().prepare("SELECT * FROM termin WHERE id = ?").get(id) as Row | undefined;
  return r ? toTermin(r) : null;
}

/** Entscheidung nur aus dem Status "angefragt" (und nur solange die Anfrage nicht abgelaufen ist). Gibt false zurück, wenn schon entschieden. */
export function decide(id: string, status: "bestaetigt" | "abgelehnt" | "alternativ", note = "", now = Date.now()): boolean {
  const r = open()
    .prepare("UPDATE termin SET status = ?, decided_at = ?, note = ? WHERE id = ? AND status = 'angefragt' AND created_at > ?")
    .run(status, now, note, id, now - pendingMs());
  return Number(r.changes) === 1;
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

/** Anfragen, die länger als pendingHours unentschieden sind, werden "abgelaufen" (geben den Zeitraum frei). Liefert die Anzahl. */
export function expirePending(now = Date.now()): number {
  return Number(open().prepare("UPDATE termin SET status = 'abgelaufen' WHERE status = 'angefragt' AND created_at <= ?").run(now - pendingMs()).changes);
}

/** Löscht Anfragen nach Ablauf der Aufbewahrungsfrist (ab dem späteren von Terminende und Anfragedatum). Liefert die Anzahl. */
export function purgeOld(now = Date.now()): number {
  const d = new Date(now);
  d.setUTCMonth(d.getUTCMonth() - TERMIN_CONFIG.retentionMonths);
  const cutoff = d.getTime();
  return Number(open().prepare("DELETE FROM termin WHERE MAX(created_at, end_utc) < ?").run(cutoff).changes);
}

/** Anfrage entfernen (z. B. wenn die Benachrichtigung an Andreas Tonn nicht versendet werden konnte) */
export function deleteTermin(id: string) {
  open().prepare("DELETE FROM termin WHERE id = ?").run(id);
}
