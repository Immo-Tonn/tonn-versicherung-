// Reine Kalenderrechnung für die Monatsansicht (Woche beginnt am Montag). Daten als "JJJJ-MM-TT", Monate als "JJJJ-MM"; alles in UTC, damit
// weder Zeitzone noch Sommerzeit die Zellen verschieben.
const pad = (n: number) => String(n).padStart(2, "0");

export const monthOf = (date: string) => date.slice(0, 7);

/** Monat um n verschieben ("2026-12" + 1 = "2027-01") */
export function addMonth(ym: string, n: number): string {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`;
}

/** Zellen des Monats: zuerst Leerzellen (null) bis zum Montag, dann alle Tage. */
export function monthCells(ym: string): (string | null)[] {
  const [y, m] = ym.split("-").map(Number);
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return [...Array<null>(lead).fill(null), ...Array.from({ length: count }, (_, i) => `${ym}-${pad(i + 1)}`)];
}
