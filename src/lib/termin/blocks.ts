// Gesperrte Zeiten: schnelle Sperre ("sperre") und Abwesenheit ("abwesenheit", auch wiederkehrend).
import { getDb, newId } from "./store.ts";
import { addDays, isDate, isTime, utcToZoned, zonedToUtc } from "./slots.ts";
import { TIME_ZONE } from "./config.ts";

export type BlockKind = "sperre" | "abwesenheit";
export type Block = { id: string; start_utc: number; end_utc: number; kind: BlockKind; note: string; series_id: string };

export const QUICK_CHOICES = ["1h", "2h", "halb", "tag"] as const;
export type QuickChoice = (typeof QUICK_CHOICES)[number];
export const REPEAT_CHOICES = ["", "woche", "zwei_wochen", "monat"] as const;
export type Repeat = (typeof REPEAT_CHOICES)[number];
const MAX_OCCURRENCES = 105;
const NOTE_MAX = 200;

const at = (date: string, time: string) => zonedToUtc(date, time, TIME_ZONE);
const dayStart = (date: string) => at(date, "00:00");

/** Zeitraum einer schnellen Sperre. "Halber Tag": Vormittag (bis 13:00) oder Nachmittag, je nach Beginn. */
export function quickRange(date: string, time: string, choice: QuickChoice): { start: number; end: number } {
  if (choice === "tag") return { start: dayStart(date), end: dayStart(addDays(date, 1)) };
  if (choice === "halb") return time < "13:00" ? { start: dayStart(date), end: at(date, "13:00") } : { start: at(date, "13:00"), end: dayStart(addDays(date, 1)) };
  const start = at(date, time);
  return { start, end: start + (choice === "1h" ? 1 : 2) * 3_600_000 };
}

function insert(start: number, end: number, kind: BlockKind, note: string, series: string, now: number) {
  getDb().prepare("INSERT INTO block (id, created_at, start_utc, end_utc, kind, note, series_id) VALUES (?, ?, ?, ?, ?, ?, ?)").run(newId(), now, start, end, kind, note.trim().slice(0, NOTE_MAX), series);
}

export function quickBlock(date: string, time: string, choice: string, note: string, now = Date.now(), until = ""): boolean {
  if (!isDate(date) || !isTime(time)) return false;
  let range: { start: number; end: number };
  if (choice === "eigen") {
    if (!isTime(until) || until <= time) return false;
    range = { start: at(date, time), end: at(date, until) };
  } else if ((QUICK_CHOICES as readonly string[]).includes(choice)) range = quickRange(date, time, choice as QuickChoice);
  else return false;
  const { start, end } = range;
  insert(start, end, "sperre", note, "", now);
  return true;
}

const addMonths = (date: string, n: number): string | null => {
  const [y, m, d] = date.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1 + n, d));
  return t.getUTCDate() === d ? t.toISOString().slice(0, 10) : null; // z. B. 31. gibt es nicht in jedem Monat
};

/** Abwesenheit über ganze Tage [from, to], optional wiederholt bis `until`. Liefert die Zahl der angelegten Zeiträume (0 = Eingabe ungültig). */
export function addAbsence(input: { from: string; to: string; note: string; repeat: string; until: string }, now = Date.now()): number {
  const { from, to, note, repeat, until } = input;
  if (!isDate(from) || !isDate(to) || to < from || to > addDays(from, 366) || !(REPEAT_CHOICES as readonly string[]).includes(repeat)) return 0;
  if (repeat && (!isDate(until) || until < from || until > addDays(from, 732))) return 0;
  let length = 0;
  while (addDays(from, length) < to) length++;
  const starts: string[] = [from];
  for (let i = 1; repeat && starts.length < MAX_OCCURRENCES && i <= MAX_OCCURRENCES; i++) {
    const next = repeat === "monat" ? addMonths(from, i) : addDays(from, i * (repeat === "woche" ? 7 : 14));
    if (next === null) continue;
    if (next > until) break;
    starts.push(next);
  }
  const series = starts.length > 1 ? newId() : "";
  for (const s of starts) insert(dayStart(s), dayStart(addDays(s, length + 1)), "abwesenheit", note, series, now);
  return starts.length;
}

export function listBlocks(from: number, to: number): Block[] {
  const rows = getDb().prepare("SELECT id, start_utc, end_utc, kind, note, series_id FROM block WHERE end_utc > ? AND start_utc < ? ORDER BY start_utc").all(from, to) as unknown as Block[];
  return rows.map((r) => ({ ...r, start_utc: Number(r.start_utc), end_utc: Number(r.end_utc) }));
}

export function removeBlock(id: string): boolean {
  return Number(getDb().prepare("DELETE FROM block WHERE id = ?").run(id).changes) === 1;
}

/** Alle noch nicht vergangenen Zeiträume einer Serie entfernen */
export function removeSeries(series: string, now = Date.now()): number {
  if (!series) return 0;
  return Number(getDb().prepare("DELETE FROM block WHERE series_id = ? AND end_utc > ?").run(series, now).changes);
}

export const isFullDay = (b: Block) => utcToZoned(b.start_utc, TIME_ZONE).time === "00:00" && utcToZoned(b.end_utc, TIME_ZONE).time === "00:00";
