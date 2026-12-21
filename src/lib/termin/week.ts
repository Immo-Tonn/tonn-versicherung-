// Tagesansicht für den internen Bereich: Termine, Sperren und noch buchbare Fenster je Tag.
import { BLOCKED_DATES, TIME_ZONE } from "./config.ts";
import { listBlocks, type Block } from "./blocks.ts";
import { readSettings } from "./settings.ts";
import { addDays, utcToZoned, weekday, zonedToUtc } from "./slots.ts";
import { getDb, listPast, listTermine, type Termin } from "./store.ts";

export type DayView = {
  date: string;
  termine: Termin[];
  blocks: Block[];
  /** noch buchbare Abschnitte der Online-Fenster (Ortszeit) */
  open: { from: string; to: string }[];
  closed: boolean;
};

const at = (date: string, time: string) => zonedToUtc(date, time, TIME_ZONE);

export const today = (now = Date.now()) => utcToZoned(now, TIME_ZONE).date;
export const mondayOf = (date: string) => addDays(date, -((weekday(date) + 6) % 7));

/** Kommende Termine (bestätigt und noch wartend) */
export const upcomingTermine = (now = Date.now()) => listTermine(now, now + 400 * 86_400_000, now);

export const TERMINE_FILTERS = ["heute", "woche", "monat", "alle", "vergangen"] as const;
export type TermineFilter = (typeof TERMINE_FILTERS)[number];

/** Tage der Ansicht "Nächste 30 Tage" (heute eingeschlossen) */
export const MONTH_AHEAD_DAYS = 30;

/** Auswahl der Liste "Termine": heute, diese Woche (Mo–So), die nächsten 30 Tage, alle kommenden oder vergangene (neueste zuerst). */
export function filterTermine(filter: TermineFilter, now = Date.now()): Termin[] {
  if (filter === "vergangen") return listPast(now);
  if (filter === "alle") return upcomingTermine(now);
  if (filter === "monat") return listTermine(at(today(now), "00:00"), at(addDays(today(now), MONTH_AHEAD_DAYS), "00:00"), now);
  const date = today(now);
  const from = filter === "heute" ? date : mondayOf(date);
  return listTermine(at(from, "00:00"), at(addDays(from, filter === "heute" ? 1 : 7), "00:00"), now);
}

/** Kommende Sperren und Abwesenheiten */
export const upcomingBlocks = (now = Date.now()) => listBlocks(now, now + 800 * 86_400_000);

/** Nächste volle Viertelstunde (Vorgabe für die schnelle Sperre) */
export function nextQuarter(now = Date.now()) {
  const q = 15 * 60_000;
  return utcToZoned(Math.ceil(now / q) * q, TIME_ZONE);
}

export function dayViews(from: string, count: number, now = Date.now()): DayView[] {
  const settings = readSettings(getDb());
  const start = at(from, "00:00");
  const end = at(addDays(from, count), "00:00");
  const termine = listTermine(start, end, now);
  const blocks = listBlocks(start, end);
  return Array.from({ length: count }, (_, i) => {
    const date = addDays(from, i);
    const a = at(date, "00:00");
    const b = at(addDays(date, 1), "00:00");
    const dayTermine = termine.filter((t) => t.start_utc >= a && t.start_utc < b);
    const dayBlocks = blocks.filter((x) => x.end_utc > a && x.start_utc < b);
    const closed = BLOCKED_DATES.includes(date);
    const taken = [
      ...dayTermine.map((t) => [t.start_utc, t.end_utc]),
      ...dayBlocks.map((x) => [x.start_utc, x.end_utc]),
      ...(settings.pause ? [[at(date, settings.pause[0]), at(date, settings.pause[1])]] : []),
      [-Infinity, now],
    ].sort((x, y) => x[0] - y[0]);
    const open: { from: string; to: string }[] = [];
    for (const [x, y] of closed ? [] : (settings.windows[weekday(date)] ?? [])) {
      let cursor = at(date, x);
      const stop = at(date, y);
      const push = (until: number) => {
        // auf das Viertelstundenraster runden; Reste unter 15 Minuten nicht anzeigen
        const q = 15 * 60_000;
        const s = Math.ceil(cursor / q) * q;
        if (until - s >= q) open.push({ from: utcToZoned(s, TIME_ZONE).time, to: utcToZoned(until, TIME_ZONE).time });
      };
      for (const [s, e] of taken) {
        if (e <= cursor || s >= stop) continue;
        if (s > cursor) push(s);
        cursor = Math.max(cursor, e);
      }
      if (cursor < stop) push(stop);
    }
    return { date, termine: dayTermine, blocks: dayBlocks, open, closed };
  });
}

export type Part =
  | { kind: "termin"; from: number; to: number; termin: Termin; first: boolean }
  | { kind: "block"; from: number; to: number; block: Block; first: boolean }
  | { kind: "pause" | "empty"; from: number; to: number };
export type Hour = { label: string; parts: Part[] };

/** Vorgabe der Tagesansicht (nur Anzeige; die Online-Fenster stehen in den Einstellungen) */
export const DAY_VIEW = { first: 9, last: 20 } as const;

/** Stundenraster eines Tages. Ohne `whole` 9–20 Uhr, erweitert um Online-Fenster, Termine und Sperren außerhalb davon. */
export function dayHours(date: string, now = Date.now(), whole = false): { view: DayView; hours: Hour[] } {
  const settings = readSettings(getDb());
  const [view] = dayViews(date, 1, now);
  const dayStart = at(date, "00:00");
  const dayEnd = at(addDays(date, 1), "00:00");
  const hourOf = (ms: number) => (ms >= dayEnd ? 24 : ms <= dayStart ? 0 : Number(utcToZoned(ms, TIME_ZONE).time.slice(0, 2)));
  const endHourOf = (ms: number) => (ms >= dayEnd ? 24 : Number(utcToZoned(ms - 1, TIME_ZONE).time.slice(0, 2)) + 1);
  let first = 0;
  let last = 24;
  if (!whole) {
    const windows = settings.windows[weekday(date)] ?? [];
    first = Math.min(DAY_VIEW.first, ...windows.map(([a]) => Number(a.slice(0, 2))));
    last = Math.max(DAY_VIEW.last, ...windows.map(([, b]) => Math.ceil((Number(b.slice(0, 2)) * 60 + Number(b.slice(3))) / 60)));
    // Termine und stundenweise Sperren außerhalb davon einbeziehen (ganztägige Sperren dehnen das Raster nicht)
    const items = [...view.termine, ...view.blocks.filter((b) => b.start_utc > dayStart || b.end_utc < dayEnd)];
    for (const x of items) {
      if (x.start_utc > dayStart) first = Math.min(first, hourOf(x.start_utc));
      if (x.end_utc < dayEnd) last = Math.max(last, endHourOf(x.end_utc));
    }
  }
  const pause = settings.pause ? [at(date, settings.pause[0]), at(date, settings.pause[1])] : null;
  const hh = (h: number) => (h >= 24 ? dayEnd : at(date, `${String(h).padStart(2, "0")}:00`));
  const hours: Hour[] = [];
  for (let h = first; h < last; h++) {
    const from = hh(h);
    const to = hh(h + 1);
    if (to <= from) continue; // Stunde, die es wegen der Zeitumstellung nicht gibt
    const taken: Part[] = [
      ...view.termine.filter((t) => t.start_utc < to && t.end_utc > from).map((t): Part => ({ kind: "termin", from: Math.max(from, t.start_utc), to: Math.min(to, t.end_utc), termin: t, first: t.start_utc >= from || h === first })),
      ...view.blocks.filter((b) => b.start_utc < to && b.end_utc > from).map((b): Part => ({ kind: "block", from: Math.max(from, b.start_utc), to: Math.min(to, b.end_utc), block: b, first: b.start_utc >= from || h === first })),
    ].sort((a, b) => a.from - b.from);
    const parts: Part[] = [];
    let cursor = from;
    const gap = (until: number) => {
      // Lücke ab 15 Minuten; die Mittagspause wird gesondert gekennzeichnet
      const cut = pause ? [cursor, ...pause.filter((p) => p > cursor && p < until), until] : [cursor, until];
      for (let i = 0; i + 1 < cut.length; i++)
        if (cut[i + 1] - cut[i] >= 15 * 60_000) parts.push({ kind: pause && cut[i] >= pause[0] && cut[i] < pause[1] ? "pause" : "empty", from: cut[i], to: cut[i + 1] });
    };
    for (const p of taken) {
      if (p.from > cursor) gap(p.from);
      parts.push(p);
      cursor = Math.max(cursor, p.to);
    }
    if (cursor < to) gap(to);
    hours.push({ label: `${String(h).padStart(2, "0")}:00`, parts });
  }
  return { view, hours };
}

/** Wochen eines Monats ("JJJJ-MM") als Listen der Tage dieses Monats */
export function monthWeeks(month: string): string[][] {
  const weeks: string[][] = [];
  for (let d = `${month}-01`; d.startsWith(month); d = addDays(d, 1)) {
    if (!weeks.length || weekday(d) === 1) weeks.push([]);
    weeks.at(-1)!.push(d);
  }
  return weeks;
}
