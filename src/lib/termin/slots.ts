// Reine Funktionen (ohne Datenbank, ohne Next.js): Berechnung der buchbaren Zeiten. Getestet in slots.test.ts.
import type { OPENING_HOURS as OpeningHoursType } from "./config.ts";

export type SlotConfig = {
  timeZone: string;
  openingHours: typeof OpeningHoursType;
  /** Pausen an jedem Tag, z. B. Mittagspause */
  breaks?: readonly (readonly [string, string])[];
  blockedDates: readonly string[];
  slotStepMinutes: number;
  bufferMinutes: number;
  minLeadHours: number;
  maxDaysAhead: number;
};

/** belegter Zeitraum (UTC-Millisekunden); `exact` = ohne Pause davor und danach (Sperren und Abwesenheiten) */
export type Busy = { start: number; end: number; exact?: boolean };

const pad = (n: number) => String(n).padStart(2, "0");

/** Versatz der Zeitzone gegenüber UTC zum Zeitpunkt `ts` in Millisekunden (Berlin: +1 h Winter, +2 h Sommer). */
export function tzOffsetMs(ts: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(new Date(ts));
  const v = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(v("year"), v("month") - 1, v("day"), v("hour"), v("minute"), v("second"));
  return asUtc - Math.floor(ts / 1000) * 1000;
}

/** Ortszeit (Datum JJJJ-MM-TT, Uhrzeit HH:MM) -> UTC-Millisekunden. Zeiten, die es wegen der Zeitumstellung nicht gibt, werden nach vorn verschoben. */
export function zonedToUtc(date: string, time: string, timeZone: string): number {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  let ts = guess - tzOffsetMs(guess, timeZone);
  const off2 = tzOffsetMs(ts, timeZone);
  if (guess - off2 !== ts) ts = guess - off2;
  return ts;
}

/** UTC-Millisekunden -> Ortsdatum JJJJ-MM-TT und Uhrzeit HH:MM */
export function utcToZoned(ts: number, timeZone: string): { date: string; time: string } {
  const o = tzOffsetMs(ts, timeZone);
  const d = new Date(ts + o);
  return { date: `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`, time: `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}` };
}

/** Datum + n Tage (reine Kalenderrechnung, unabhängig von der Zeitumstellung) */
export function addDays(date: string, n: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

export const weekday = (date: string): number => {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
};

const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const fromMin = (n: number) => `${pad(Math.floor(n / 60))}:${pad(n % 60)}`;
export const isDate = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + "T00:00:00Z")) && addDays(s, 0) === s;
export const isTime = (s: unknown): s is string => typeof s === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);

/** Überschneidet sich [start, start+Dauer] (mit Pause) mit einem belegten Zeitraum? */
export function conflicts(start: number, end: number, busy: Busy[], bufferMinutes: number): boolean {
  const buf = bufferMinutes * 60_000;
  return busy.some((b) => start < b.end + (b.exact ? 0 : buf) && end + (b.exact ? 0 : buf) > b.start);
}

/** Ist genau diese Startzeit buchbar? (Gleiche Regeln wie in der Liste; der Server prüft damit jede Buchung erneut.) */
export function isSlotAvailable(date: string, time: string, minutes: number, busy: Busy[], now: number, cfg: SlotConfig): boolean {
  if (!isDate(date) || !isTime(time)) return false;
  if (cfg.blockedDates.includes(date)) return false;
  const windows = cfg.openingHours[weekday(date)];
  if (!windows) return false;
  const startMin = toMin(time);
  if (startMin % cfg.slotStepMinutes !== 0) return false;
  if (!windows.some(([a, b]) => startMin >= toMin(a) && startMin + minutes <= toMin(b))) return false;
  if (cfg.breaks?.some(([a, b]) => startMin < toMin(b) && startMin + minutes > toMin(a))) return false;
  const start = zonedToUtc(date, time, cfg.timeZone);
  const end = start + minutes * 60_000;
  if (start < now + cfg.minLeadHours * 3_600_000) return false;
  if (start > now + cfg.maxDaysAhead * 86_400_000) return false;
  return !conflicts(start, end, busy, cfg.bufferMinutes);
}

/** Alle Startzeiten innerhalb der Öffnungszeiten je Tag (ohne Belegung und Vorlaufzeit), nur für die Anzeige: belegte Zeiten erscheinen im Formular ausgegraut. Gesperrte Tage fehlen. */
export function daySlotGrid(from: string, to: string, minutes: number, cfg: SlotConfig): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (let d = from, guard = 0; d <= to && guard < 400; d = addDays(d, 1), guard++) {
    const windows = cfg.openingHours[weekday(d)];
    if (!windows || cfg.blockedDates.includes(d)) continue;
    const times: string[] = [];
    for (const [a, b] of windows) for (let m = toMin(a); m + minutes <= toMin(b); m += cfg.slotStepMinutes) times.push(fromMin(m));
    if (times.length) out[d] = times;
  }
  return out;
}

/** Alle buchbaren Startzeiten je Tag ab `from` bis `to` (jeweils einschließlich, Ortsdaten); Tage ohne Zeiten fehlen. */
export function availableSlots(from: string, to: string, minutes: number, busy: Busy[], now: number, cfg: SlotConfig): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (let d = from, guard = 0; d <= to && guard < 400; d = addDays(d, 1), guard++) {
    const windows = cfg.openingHours[weekday(d)];
    if (!windows || cfg.blockedDates.includes(d)) continue;
    const times: string[] = [];
    for (const [a, b] of windows) {
      for (let m = toMin(a); m + minutes <= toMin(b); m += cfg.slotStepMinutes) {
        const t = fromMin(m);
        if (isSlotAvailable(d, t, minutes, busy, now, cfg)) times.push(t);
      }
    }
    if (times.length) out[d] = times;
  }
  return out;
}
