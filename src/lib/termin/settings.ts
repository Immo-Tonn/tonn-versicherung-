// Einstellungen der Online-Buchung (im internen Bereich änderbar), gespeichert in der Termin-Datenbank.
import type { DatabaseSync } from "node:sqlite";
import { DEFAULT_PAUSE, DEFAULT_WINDOWS, HOLD_MINUTES, TERMIN_CONFIG } from "./config.ts";

export type Windows = Record<number, [string, string][]>;
export type Settings = { windows: Windows; pause: [string, string] | null; bufferMinutes: number; holdMinutes: number };

export const BUFFER_CHOICES = [0, 5, 10, 15, 30, 45, 60];
export const HOLD_CHOICES = [15, 30, 60, 120];
export const MAX_WINDOWS_PER_DAY = 3;

export const defaultSettings = (): Settings => ({ windows: DEFAULT_WINDOWS, pause: DEFAULT_PAUSE, bufferMinutes: TERMIN_CONFIG.bufferMinutes, holdMinutes: HOLD_MINUTES });

export function readSettings(db: DatabaseSync): Settings {
  const row = db.prepare("SELECT value FROM setting WHERE key = 'booking'").get() as { value: string } | undefined;
  if (!row) return defaultSettings();
  return { ...defaultSettings(), ...(JSON.parse(row.value) as Partial<Settings>) };
}

const isStep = (t: string) => /^([01]\d|2[0-3]):(00|15|30|45)$/.test(t);

/** Prüft und bereinigt die Eingaben; null, wenn etwas nicht stimmt (Zeiten im Viertelstundenraster, von < bis, keine Überschneidung). */
export function checkSettings(s: Settings): Settings | null {
  if (!BUFFER_CHOICES.includes(s.bufferMinutes) || !HOLD_CHOICES.includes(s.holdMinutes)) return null;
  const pause = s.pause && (s.pause[0] || s.pause[1]) ? s.pause : null;
  if (pause && (!isStep(pause[0]) || !isStep(pause[1]) || pause[0] >= pause[1])) return null;
  const windows: Windows = {};
  for (let day = 0; day <= 6; day++) {
    const list = [...(s.windows[day] ?? [])].sort((a, b) => a[0].localeCompare(b[0]));
    if (list.length > MAX_WINDOWS_PER_DAY) return null;
    for (let i = 0; i < list.length; i++) {
      const [from, to] = list[i];
      if (!isStep(from) || !isStep(to) || from >= to) return null;
      if (i > 0 && from < list[i - 1][1]) return null;
    }
    if (list.length) windows[day] = list;
  }
  return { windows, pause, bufferMinutes: s.bufferMinutes, holdMinutes: s.holdMinutes };
}

export function writeSettings(db: DatabaseSync, s: Settings): boolean {
  const clean = checkSettings(s);
  if (!clean) return false;
  db.prepare("INSERT INTO setting (key, value) VALUES ('booking', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(JSON.stringify(clean));
  return true;
}
