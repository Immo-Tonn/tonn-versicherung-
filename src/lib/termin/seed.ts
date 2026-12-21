// Testdaten für die lokale Entwicklung (npm run dev:seed). Alle Zeilen tragen das Kennzeichen "seed-" und werden beim nächsten Lauf ersetzt.
import { relative, resolve, sep } from "node:path";
import { TIME_ZONE } from "./config.ts";
import { addDays, utcToZoned, weekday, zonedToUtc } from "./slots.ts";
import { getDb } from "./store.ts";

/** Schutz: nur außerhalb der Produktion und nur eine Datenbank im Ordner .data des Projekts. Liefert den Pfad oder wirft. */
export function seedTarget(env: Record<string, string | undefined>, cwd: string): string {
  if (env.NODE_ENV === "production") throw new Error("Abbruch: In der Produktion werden keine Testdaten angelegt.");
  const path = resolve(cwd, env.TERMIN_DB_PATH || ".data/termin.sqlite");
  const inside = relative(resolve(cwd, ".data"), path);
  if (!inside || inside === ".." || inside.startsWith(`..${sep}`) || resolve(cwd, ".data", inside) !== path)
    throw new Error(`Abbruch: Testdaten nur für eine lokale Datenbank im Ordner .data (nicht: ${path}).`);
  return path;
}

const nextWorkday = (date: string, step = 1) => {
  let d = addDays(date, step);
  while (weekday(d) === 0 || weekday(d) === 6) d = addDays(d, step);
  return d;
};

/** Ersetzt die früheren Testdaten durch neue rund um heute. Echte Einträge bleiben unberührt; es werden keine E-Mails ausgelöst. */
export function seedDemo(now = Date.now()): { termine: number; blocks: number } {
  const db = getDb();
  db.exec("DELETE FROM termin WHERE id LIKE 'seed-%'; DELETE FROM block WHERE id LIKE 'seed-%';");
  const here = utcToZoned(now, TIME_ZONE);
  const today = here.date;
  const [d1, d2, d3] = [1, 2, 3].reduce<string[]>((list) => [...list, nextWorkday(list.at(-1) ?? today)], []);
  const at = (date: string, time: string) => zonedToUtc(date, time, TIME_ZONE);
  const later = `${String(Math.min(21, Number(here.time.slice(0, 2)) + 2)).padStart(2, "0")}:00`;

  const termine: [date: string, time: string, minutes: number, type: string, name: string, status: string][] = [
    [nextWorkday(today, -1), "10:00", 45, "beratung", "Test Berger", "bestaetigt"],
    [today, later, 30, "kurz", "Test Yilmaz", "bestaetigt"],
    [d1, "09:30", 45, "beratung", "Test Hoffmann", "bestaetigt"],
    [d1, "15:00", 30, "", "", "bestaetigt"],
    [d2, "11:00", 15, "kurz", "Test Nowak", "wartet_auf_bestaetigung"],
    [d3, "18:00", 60, "beratung", "Test Schulze-Wienkamp", "bestaetigt"],
  ];
  const insert = db.prepare(
    "INSERT INTO termin (id, created_at, status, start_utc, end_utc, type, name, phone, email, comment, ui_locale, source, hold_until, reminder_sent, confirmation_sent, office_sent) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'de', 'manual', ?, 1, 1, 1)",
  );
  termine.forEach(([date, time, minutes, type, name, status], i) => {
    const start = at(date, time);
    insert.run(`seed-t${i}`, now, status, start, start + minutes * 60_000, type, name, name ? "0251 000000" : "", name ? `test${i}@example.org` : "", i === 2 ? "Testnotiz: Unterlagen zur Krankenversicherung" : "", status === "wartet_auf_bestaetigung" ? now + 24 * 3_600_000 : 0);
  });

  const blocks: [start: number, end: number, kind: string, note: string][] = [
    [at(d1, "13:00"), at(d1, "15:00"), "sperre", "Außentermin"],
    [at(nextWorkday(d3), "00:00"), at(addDays(nextWorkday(d3), 1), "00:00"), "abwesenheit", "Fortbildung"],
  ];
  const insertBlock = db.prepare("INSERT INTO block (id, created_at, start_utc, end_utc, kind, note) VALUES (?, ?, ?, ?, ?, ?)");
  blocks.forEach(([start, end, kind, note], i) => insertBlock.run(`seed-b${i}`, now, start, end, kind, note));
  return { termine: termine.length, blocks: blocks.length };
}
