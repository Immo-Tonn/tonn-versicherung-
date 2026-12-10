// Ablauf der Terminbuchung: Slots, Anfrage, Entscheidung, Erinnerungen, Aufräumen. Keine Personendaten in Logs oder URLs.
import { MEETING_TYPES, OPENING_HOURS, BLOCKED_DATES, TERMIN_CONFIG, TIME_ZONE, type MeetingType } from "./config.ts";
import { mailAlternative, mailConfirmed, mailDeclined, mailReminder, mailToAndreas, SITE } from "./mails.ts";
import { sendMail } from "./mail.ts";
import { availableSlots, addDays, isSlotAvailable, utcToZoned, zonedToUtc, type SlotConfig } from "./slots.ts";
import { busyIntervals, createTermin, decide, deleteTermin, dueReminders, expirePending, getTermin, markReminderSent, purgeOld } from "./store.ts";
import { createToken, verifyToken, type TokenAction } from "./token.ts";
import { validateBooking, type BookingErrors, type BookingInput } from "./validate.ts";

export const slotConfig: SlotConfig = {
  timeZone: TIME_ZONE,
  openingHours: OPENING_HOURS,
  blockedDates: BLOCKED_DATES,
  slotStepMinutes: TERMIN_CONFIG.slotStepMinutes,
  bufferMinutes: TERMIN_CONFIG.bufferMinutes,
  minLeadHours: TERMIN_CONFIG.minLeadHours,
  maxDaysAhead: TERMIN_CONFIG.maxDaysAhead,
};

/** Buchbare Zeiten je Tag für die Terminart; Zeitraum auf das Buchungsfenster begrenzt. */
export function getSlots(type: string, now = Date.now()): { days: Record<string, string[]>; from: string; to: string } | null {
  if (!Object.prototype.hasOwnProperty.call(MEETING_TYPES, type)) return null;
  const minutes = MEETING_TYPES[type as MeetingType].minutes;
  const from = utcToZoned(now, TIME_ZONE).date;
  const to = addDays(from, TERMIN_CONFIG.maxDaysAhead + 1);
  const busy = busyIntervals(zonedToUtc(from, "00:00", TIME_ZONE), zonedToUtc(to, "23:59", TIME_ZONE), now);
  return { days: availableSlots(from, to, minutes, busy, now, slotConfig), from, to };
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

export async function submitBooking(input: BookingInput & { locale: string }, now = Date.now()): Promise<SubmitResult> {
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
    },
    now,
    (busy) => isSlotAvailable(input.date, input.time, minutes, busy, now, slotConfig),
  );
  if (!res.ok) return { ok: false, error: res.reason };
  const t = res.termin;
  const validUntil = now + TERMIN_CONFIG.actionLinkDays * 86_400_000;
  const link = (a: TokenAction) => `${SITE}/termin/aktion?t=${createToken(t.id, a, validUntil)}`;
  const sent = await sendMail(mailToAndreas(t, { bestaetigen: link("bestaetigen"), ablehnen: link("ablehnen"), vorschlag: link("vorschlag") }, validUntil));
  if (!sent) {
    deleteTermin(t.id); // Andreas Tonn wurde nicht benachrichtigt: Anfrage verwerfen, damit der Zeitraum nicht blockiert bleibt
    return { ok: false, error: "send_failed" };
  }
  return { ok: true };
}

export type DecisionResult = { ok: true; status: "bestaetigt" | "abgelehnt" | "alternativ" } | { ok: false; error: "invalid_link" | "expired_link" | "already_decided" | "expired_request" | "note_required" | "send_failed" };

export async function decideByToken(token: string, note: string, now = Date.now()): Promise<DecisionResult> {
  const v = verifyToken(token, now);
  if (!v.ok) return { ok: false, error: v.reason === "expired" ? "expired_link" : "invalid_link" };
  const t = getTermin(v.id);
  if (!t) return { ok: false, error: "invalid_link" };
  if (t.status !== "angefragt") return { ok: false, error: "already_decided" };
  if (t.created_at <= now - TERMIN_CONFIG.pendingHours * 3_600_000) return { ok: false, error: "expired_request" };
  const cleanNote = note.trim().slice(0, 1000);
  if (v.action === "vorschlag" && !cleanNote) return { ok: false, error: "note_required" };
  const status = v.action === "bestaetigen" ? "bestaetigt" : v.action === "ablehnen" ? "abgelehnt" : "alternativ";
  if (!decide(t.id, status, cleanNote, now)) return { ok: false, error: "already_decided" };
  const mail = status === "bestaetigt" ? mailConfirmed(t) : status === "abgelehnt" ? mailDeclined(t) : mailAlternative(t, cleanNote);
  if (!(await sendMail(mail))) return { ok: false, error: "send_failed" }; // Entscheidung ist gespeichert; Hinweis an Andreas Tonn auf der Seite
  return { ok: true, status };
}

/** Periodische Wartung: abgelaufene Anfragen, Erinnerungen (24 h vorher), Löschung nach Aufbewahrungsfrist. */
export async function runMaintenance(now = Date.now()): Promise<{ expired: number; reminded: number; purged: number }> {
  const expired = expirePending(now);
  let reminded = 0;
  for (const t of dueReminders(now)) {
    if (await sendMail(mailReminder(t))) {
      markReminderSent(t.id);
      reminded++;
    }
  }
  return { expired, reminded, purged: purgeOld(now) };
}

