// Ablauf der Terminbuchung: Slots, Reservierung, Bestätigung durch den Kunden, Absage/Verschiebung, Erinnerungen, Aufräumen. Keine Personendaten in Logs oder URLs.
import { MEETING_TYPES, OPENING_HOURS, BREAKS, BLOCKED_DATES, HOLD_MINUTES, TERMIN_CONFIG, TIME_ZONE, type MeetingType } from "./config.ts";
import { mailCancelled, mailConfirmed, mailPleaseConfirm, mailReminder, mailReschedule, mailToOffice, SITE } from "./mails.ts";
import { sendMail } from "./mail.ts";
import { availableSlots, daySlotGrid, addDays, isSlotAvailable, utcToZoned, zonedToUtc, type SlotConfig } from "./slots.ts";
import { busyIntervals, cancelTermin, confirmHold, createTermin, deleteTermin, dueReminders, expireHolds, getTermin, markReminderSent, markSent, purgeOld, unsentMails, type ConfirmState, type Termin } from "./store.ts";
import { createToken, fingerprint, verifyToken } from "./token.ts";
import { validateBooking, type BookingErrors, type BookingInput } from "./validate.ts";

export const slotConfig: SlotConfig = {
  timeZone: TIME_ZONE,
  openingHours: OPENING_HOURS,
  breaks: BREAKS,
  blockedDates: BLOCKED_DATES,
  slotStepMinutes: TERMIN_CONFIG.slotStepMinutes,
  bufferMinutes: TERMIN_CONFIG.bufferMinutes,
  minLeadHours: TERMIN_CONFIG.minLeadHours,
  maxDaysAhead: TERMIN_CONFIG.maxDaysAhead,
};

/** Buchbare Zeiten je Tag für die Terminart; Zeitraum auf das Buchungsfenster begrenzt. */
export function getSlots(type: string, now = Date.now()): { days: Record<string, string[]>; grid: Record<string, string[]>; from: string; to: string } | null {
  if (!Object.prototype.hasOwnProperty.call(MEETING_TYPES, type)) return null;
  const minutes = MEETING_TYPES[type as MeetingType].minutes;
  const from = utcToZoned(now, TIME_ZONE).date;
  const to = addDays(from, TERMIN_CONFIG.maxDaysAhead + 1);
  const busy = busyIntervals(zonedToUtc(from, "00:00", TIME_ZONE), zonedToUtc(to, "23:59", TIME_ZONE), now);
  return { days: availableSlots(from, to, minutes, busy, now, slotConfig), grid: daySlotGrid(from, to, minutes, slotConfig), from, to };
}

export type SubmitResult = { ok: true } | { ok: false; error: "invalid"; fields: BookingErrors } | { ok: false; error: "taken" | "too_many" | "send_failed" | "not_configured" };

export function parseBooking(body: Record<string, unknown>): BookingInput & { locale: string } {
  const s = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max + 1) : "");
  return {
    type: s(body.type, 30),
    date: s(body.date, 10),
    time: s(body.time, 5),
    name: s(body.name, 100),
    phone: s(body.phone, 40),
    email: s(body.email, 200),
    comment: s(body.comment, 1000),
    privacy: body.privacy,
    locale: s(body.locale, 2),
  };
}

export async function submitBooking(input: BookingInput & { locale: string }, now = Date.now(), ip = ""): Promise<SubmitResult> {
  const fields = validateBooking(input);
  if (Object.keys(fields).length) return { ok: false, error: "invalid", fields };
  if (process.env.NODE_ENV === "production" && (process.env.TERMIN_SECRET ?? "").length < 32) {
    console.error("[termin] TERMIN_SECRET nicht konfiguriert");
    return { ok: false, error: "not_configured" };
  }
  const type = input.type as MeetingType;
  const minutes = MEETING_TYPES[type].minutes;
  const start = zonedToUtc(input.date, input.time, TIME_ZONE);
  const res = createTermin(
    {
      start_utc: start,
      type,
      name: input.name.trim().replace(/\s+/g, " "),
      phone: input.phone.trim(),
      email: input.email.trim(),
      comment: input.comment.trim(),
      ui_locale: (["de", "en", "ru"] as string[]).includes(input.locale) ? input.locale : "de",
      ip_hash: ip && ip !== "unknown" ? fingerprint(ip) : "",
    },
    now,
    (busy) => isSlotAvailable(input.date, input.time, minutes, busy, now, slotConfig),
  );
  if (!res.ok) return { ok: false, error: res.reason };
  const t = res.termin;
  const link = `${SITE}/termin/bestaetigen?t=${createToken(t.id, "kunde", now + HOLD_MINUTES * 60_000)}`;
  if (!(await sendMail(mailPleaseConfirm(t, link)))) {
    deleteTermin(t.id); // ohne E-Mail kann niemand bestätigen: Zeitraum nicht blockieren
    return { ok: false, error: "send_failed" };
  }
  return { ok: true };
}

export type ConfirmResult = { state: ConfirmState | "pending"; locale: "de" | "en" | "ru" };

const localeOf = (t: Termin | null) => (t?.ui_locale === "en" || t?.ui_locale === "ru" ? t.ui_locale : "de");

function checkCustomerToken(token: string, now: number): { t: Termin; expired: boolean } | null {
  const v = verifyToken(token, now);
  if (!v.ok && v.reason !== "expired") return null;
  if (v.action !== "kunde") return null;
  const t = getTermin(v.id);
  return t ? { t, expired: !v.ok } : null;
}

/** Zustand eines Bestätigungslinks, ohne etwas zu ändern (für die Anzeige der Seite). */
export function previewConfirm(token: string, now = Date.now()): ConfirmResult {
  const c = checkCustomerToken(token, now);
  if (!c) return { state: "invalid", locale: "de" };
  const locale = localeOf(c.t);
  if (c.t.status === "bestaetigt") return { state: "already", locale };
  if (c.t.status === "abgesagt" || c.t.status === "verschoben") return { state: "inactive", locale };
  if (c.expired || c.t.status !== "wartet_auf_bestaetigung") return { state: "expired", locale };
  return { state: "pending", locale };
}

const officeLinks = (t: Termin) => ({
  verschieben: `${SITE}/termin/aktion?t=${createToken(t.id, "verschieben", t.end_utc)}`,
  absagen: `${SITE}/termin/aktion?t=${createToken(t.id, "absagen", t.end_utc)}`,
});

/** Versendet die noch fehlenden E-Mails zu einem bestätigten Termin (Kunde und Büro). */
async function sendConfirmedMails(t: Termin): Promise<void> {
  if (!t.confirmation_sent && (await sendMail(mailConfirmed(t)))) markSent(t.id, "confirmation_sent");
  if (!t.office_sent && (await sendMail(mailToOffice(t, officeLinks(t))))) markSent(t.id, "office_sent");
}

/** Klick des Kunden auf den Bestätigungslink. */
export async function confirmByToken(token: string, now = Date.now()): Promise<ConfirmResult> {
  const before = previewConfirm(token, now);
  if (before.state !== "pending") return before;
  const t = checkCustomerToken(token, now)!.t;
  const state = confirmHold(t.id, now);
  if (state === "ok") await sendConfirmedMails(getTermin(t.id)!); // Fehlschläge holt der Wartungslauf nach
  return { state, locale: before.locale };
}

export type DecisionResult = { ok: true; status: "abgesagt" | "verschoben" } | { ok: false; error: "invalid_link" | "expired_link" | "already_decided" | "send_failed" };

/** Absagen oder Verschieben durch das Büro (Links in der E-Mail an Andreas Tonn). */
export async function decideByToken(token: string, note: string, now = Date.now()): Promise<DecisionResult> {
  const v = verifyToken(token, now);
  if (!v.ok) return { ok: false, error: v.reason === "expired" ? "expired_link" : "invalid_link" };
  const t = v.action === "kunde" ? null : getTermin(v.id);
  if (!t) return { ok: false, error: "invalid_link" };
  const cleanNote = note.trim().slice(0, 1000);
  const status = v.action === "absagen" ? "abgesagt" : "verschoben";
  if (!cancelTermin(t.id, status, cleanNote, now)) return { ok: false, error: "already_decided" };
  const mail = status === "abgesagt" ? mailCancelled(t) : mailReschedule(t, cleanNote);
  if (!(await sendMail(mail))) return { ok: false, error: "send_failed" }; // Entscheidung ist gespeichert; Hinweis auf der Seite
  return { ok: true, status };
}

/** Periodische Wartung: abgelaufene Reservierungen, nicht versendete E-Mails, Erinnerungen (24 h vorher), Löschung nach Aufbewahrungsfrist. */
export async function runMaintenance(now = Date.now()): Promise<{ expired: number; reminded: number; purged: number }> {
  const expired = expireHolds(now);
  for (const t of unsentMails(now)) await sendConfirmedMails(t);
  let reminded = 0;
  for (const t of dueReminders(now)) {
    if (await sendMail(mailReminder(t))) {
      markReminderSent(t.id);
      reminded++;
    }
  }
  return { expired, reminded, purged: purgeOld(now) };
}
