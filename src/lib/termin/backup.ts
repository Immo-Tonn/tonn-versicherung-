// Tägliche Sicherung der Termin-Datenbank (Buchungen, Konten, Einstellungen) als Kopie neben der Datenbank im Volume.
// Läuft aus dem Wartungslauf (alle 10 Minuten): einmal pro Tag ab 03:00 Uhr deutscher Zeit, Kopie per "VACUUM INTO" (konsistent, auch im laufenden Betrieb),
// danach werden Kopien älter als BACKUP_KEEP_DAYS gelöscht. Die Kopien enthalten Kundendaten: Zugriff nur für den Server-Benutzer (Modus 600).
import { chmodSync, existsSync, mkdirSync, readdirSync, renameSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { TIME_ZONE } from "./config.ts";
import { addDays, utcToZoned } from "./slots.ts";
import { dbPath, getDb } from "./store.ts";

export const BACKUP_TIME = "03:00";
export const BACKUP_KEEP_DAYS = 14;
const NAME = /^termin-(\d{4}-\d{2}-\d{2})\.sqlite$/;

export const backupDir = () => process.env.TERMIN_BACKUP_DIR ?? join(dirname(dbPath()), "backups");

/** Sicherung für heute anlegen, falls es Zeit ist und noch keine existiert. Liefert den Dateinamen oder null. */
export function runBackup(now = Date.now()): string | null {
  if (dbPath() === ":memory:" || process.env.TERMIN_BACKUP === "off") return null;
  const { date, time } = utcToZoned(now, TIME_ZONE);
  if (time < BACKUP_TIME) return null;
  const dir = backupDir();
  const name = `termin-${date}.sqlite`;
  const target = join(dir, name);
  if (existsSync(target)) return null;
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const tmp = join(dir, `.${name}.tmp`);
  rmSync(tmp, { force: true });
  getDb().prepare("VACUUM INTO ?").run(tmp);
  chmodSync(tmp, 0o600);
  renameSync(tmp, target); // erst fertig, dann sichtbar: eine halbe Datei zählt nie als Sicherung
  const oldest = addDays(date, -BACKUP_KEEP_DAYS);
  for (const f of readdirSync(dir)) {
    const day = NAME.exec(f)?.[1];
    if (day && day < oldest) rmSync(join(dir, f), { force: true });
  }
  return name;
}
