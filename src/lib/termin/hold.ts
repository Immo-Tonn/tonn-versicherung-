// Dauer der Reservierung (Zeit zum Bestätigen per E-Mail-Link): reine Funktionen, ohne Datenbank.
import { HOLD_BEFORE_START_MINUTES, MIN_HOLD_MINUTES } from "./config.ts";

const MIN = 60_000;

/**
 * Ende der Reservierung: Einstellung (z. B. 120 Minuten), aber höchstens bis HOLD_BEFORE_START_MINUTES vor Terminbeginn.
 * Bleibt danach weniger als MIN_HOLD_MINUTES übrig, gibt es null: dann wird keine Reservierung angelegt (nie eine, die schon abgelaufen ist).
 */
export function holdUntil(now: number, startUtc: number, holdMinutes: number): number | null {
  const until = Math.min(now + holdMinutes * MIN, startUtc - HOLD_BEFORE_START_MINUTES * MIN);
  return until - now >= MIN_HOLD_MINUTES * MIN ? until : null;
}

/**
 * Zeit, die jede Reservierung mindestens hat (für die Anzeige vor der Wahl der Uhrzeit): nie länger als die Wirklichkeit.
 * Der früheste buchbare Termin liegt mindestens minLeadHours in der Zukunft.
 */
export function guaranteedHoldMinutes(holdMinutes: number, minLeadHours: number): number {
  return Math.max(0, Math.min(holdMinutes, Math.floor(minLeadHours * 60 - HOLD_BEFORE_START_MINUTES)));
}

/** Frist als Text nach „innerhalb von“ / „within“ / „в течение“: 120 → „2 Stunden“ / „2 hours“ / „2 часов“. */
export function holdLabel(minutes: number, locale: "de" | "en" | "ru"): string {
  const m = Math.floor(minutes);
  if (m >= 60 && m % 60 === 0) {
    const h = m / 60;
    if (locale === "de") return h === 1 ? "1 Stunde" : `${h} Stunden`;
    if (locale === "en") return h === 1 ? "1 hour" : `${h} hours`;
    return h === 1 ? "1 часа" : `${h} часов`;
  }
  return locale === "de" ? `${m} Minuten` : locale === "en" ? `${m} minutes` : `${m} минут`;
}
