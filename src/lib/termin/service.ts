// Ablauf der Terminbuchung: Slots, Reservierung, Bestätigung durch den Kunden, Absage/Verschiebung, Erinnerungen, Aufräumen. Keine Personendaten in Logs oder URLs.
import { MEETING_TYPES, BLOCKED_DATES, TERMIN_CONFIG, TIME_ZONE, type MeetingType } from "./config.ts";
import { guaranteedHoldMinutes } from "./hold.ts";
import { readSettings } from "./settings.ts";
import { whenText, mailCancelled, mailDigest, mailConfirmed, mailOfficeCancelled, mailOwnCancel, mailPleaseConfirm, mailReminder, mailReschedule, mailToOffice, SITE } from "./mails.ts";
import { runBackup } from "./backup.ts";
import { sendMail } from "./mail.ts";
import { DEFAULT_MANUAL_MINUTES, MANUAL_MINUTES } from "./minutes.ts";
import { notifyAdmins } from "../push/push.ts";
import { notifyLead } from "../visit/lead.ts";
import { typeName } from "./labels.ts";
import { availableSlots, daySlotGrid, addDays, isDate, isSlotAvailable, isTime, utcToZoned, zonedToUtc, type SlotConfig } from "./slots.ts";
import { busyIntervals, cancelByCustomer, cancelTermin, claimDigest, claimReminder, confirmHold, listTermine, releaseDigest, releaseReminder, createManual, createTermin, getDb, deleteTermin, dueReminders, expireHolds, getTermin, markSent, purgeOld, unsentMails, type ConfirmState, type Termin } from "./store.ts";
import { createToken, fingerprint, verifyToken } from "./token.ts";
import { validateBooking, type BookingErrors, type BookingInput } from "./validate.ts";

/** Aktuelle Buchungsregeln: feste Werte aus config.ts, Zeitfenster, Mittagspause und Puffer aus den Einstellungen des internen Bereichs. */
export function slotConfig(): SlotConfig {
  const settings = readSettings(getDb());
  return {
    timeZone: TIME_ZONE,
    openingHours: settings.windows,
    breaks: settings.pause ? [settings.pause] : [],
    blockedDates: BLOCKED_DATES,
    slotStepMinutes: TERMIN_CONFIG.slotStepMinutes,
    bufferMinutes: settings.bufferMinutes,
    minLeadHours: TERMIN_CONFIG.minLeadHours,
    maxDaysAhead: TERMIN_CONFIG.maxDaysAhead,
  };
}

/** Reservierungsdauer für die Anzeige (Formular, Danke-Seite): nie länger als die tatsächliche Dauer jeder neuen Reservierung. */
export function shownHoldMinutes(): number {
  return guaranteedHoldMinutes(readSettings(getDb()).holdMinutes, TERMIN_CONFIG.minLeadHours);
}

/** Buchbare Zeiten je Tag für die Terminart; Zeitraum auf das Buchungsfenster begrenzt. */
export function getSlots(type: string, now = Date.now()): { days: Record<string, string[]>; grid: Record<string, string[]>; from: string; to: string; holdMinutes: number } | null {
  if (!Object.prototype.hasOwnProperty.call(MEETING_TYPES, type)) return null;
  const minutes = MEETING_TYPES[type as MeetingType].minutes;
  const from = utcToZoned(now, TIME_ZONE).date;
  const to = addDays(from, TERMIN_CONFIG.maxDaysAhead + 1);
  const busy = busyIntervals(zonedToUtc(from, "00:00", TIME_ZONE), zonedToUtc(to, "23:59", TIME_ZONE), now);
  const cfg = slotConfig();
  return { days: availableSlots(from, to, minutes, busy, now, cfg), grid: daySlotGrid(from, to, minutes, cfg), from, to, holdMinutes: shownHoldMinutes() };
}

export type SubmitResult = { ok: true } | { ok: false; error: "invalid"; fields: BookingErrors } | { ok: false; error: "taken" | "too_many" | "too_soon" | "send_failed" | "not_configured" };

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
  const cfg = slotConfig();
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
    (busy) => isSlotAvailable(input.date, input.time, minutes, busy, now, cfg),
  );
  if (!res.ok) return { ok: false, error: res.reason };
  const t = res.termin;
  const link = `${SITE}/termin/bestaetigen?t=${createToken(t.id, "kunde", t.hold_until)}`;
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

/** Versendet die noch fehlenden E-Mails (Kunde und Büro) zu einem bestätigten oder vom Kunden abgesagten Termin. */
async function sendPendingMails(t: Termin): Promise<void> {
  const cancelled = t.status === "abgesagt";
  if (!t.confirmation_sent && (await sendMail(cancelled ? mailOwnCancel(t) : mailConfirmed(t)))) markSent(t.id, "confirmation_sent");
  if (!t.office_sent && (await sendMail(cancelled ? mailOfficeCancelled(t) : mailToOffice(t, officeLinks(t))))) markSent(t.id, "office_sent");
}

/** Klick des Kunden auf den Bestätigungslink. */
export async function confirmByToken(token: string, now = Date.now()): Promise<ConfirmResult> {
  const before = previewConfirm(token, now);
  if (before.state !== "pending") return before;
  const t = checkCustomerToken(token, now)!.t;
  const state = confirmHold(t.id, now);
  if (state === "ok") {
    const fresh = getTermin(t.id)!;
    // Telegram: nur Art und Zeit des Termins, kein Name und keine Kontaktdaten (die kommen per E-Mail)
    const tg = notifyLead({ kind: "termin", type: typeName(fresh.type, "de"), when: whenText(fresh.start_utc, "de"), locale: fresh.ui_locale ?? undefined });
    await Promise.all([sendPendingMails(fresh), notifyAdmins("confirmed", fresh), tg]); // E-Mail-Fehlschläge holt der Wartungslauf nach
  }
  return { state, locale: before.locale };
}

export type CancelState = "open" | "ok" | "already" | "started" | "inactive" | "invalid";
export type CancelPreview = { state: CancelState; locale: "de" | "en" | "ru"; termin?: Termin };

/** Zustand eines Absagelinks, ohne etwas zu ändern: Das bloße Öffnen sagt nichts ab. Der Termin wird nur im Zustand "open" mitgegeben. */
export function previewCancel(token: string, now = Date.now()): CancelPreview {
  const v = verifyToken(token, now);
  if ((!v.ok && v.reason !== "expired") || v.action !== "storno") return { state: "invalid", locale: "de" };
  const t = getTermin(v.id);
  if (!t) return { state: "invalid", locale: "de" };
  const locale = localeOf(t);
  if (t.status === "abgesagt" && t.cancelled_by === "kunde") return { state: "already", locale };
  if (t.status !== "bestaetigt") return { state: "inactive", locale };
  if (!v.ok || t.start_utc <= now) return { state: "started", locale };
  return { state: "open", locale, termin: t };
}

/** Klick auf "Termin verbindlich absagen": Zeitraum wird wieder buchbar, Kunde und Büro erhalten E-Mails, beide Konten eine Benachrichtigung. */
export async function cancelByToken(token: string, now = Date.now()): Promise<CancelPreview> {
  const before = previewCancel(token, now);
  if (before.state !== "open") return before;
  const id = before.termin!.id;
  if (!cancelByCustomer(id, now)) return previewCancel(token, now);
  const t = getTermin(id)!;
  await Promise.all([sendPendingMails(t), notifyAdmins("cancelled", t)]);
  return { state: "ok", locale: before.locale };
}

export type OfficeStatus = "abgesagt" | "verschoben";

/** Absagen oder Verschieben durch das Büro (interner Bereich oder Link in der E-Mail). Der Zeitraum wird wieder buchbar. */
export async function officeDecide(id: string, status: OfficeStatus, note = "", now = Date.now()): Promise<"ok" | "ok_no_mail" | "already_decided" | "send_failed"> {
  const t = getTermin(id);
  const cleanNote = note.trim().slice(0, 1000);
  if (!t || !cancelTermin(t.id, status, cleanNote, now)) return "already_decided";
  if (!t.email) return "ok_no_mail";
  const mail = status === "abgesagt" ? mailCancelled(t) : mailReschedule(t, cleanNote);
  return (await sendMail(mail)) ? "ok" : "send_failed"; // Entscheidung ist gespeichert
}

export { DEFAULT_MANUAL_MINUTES, MANUAL_MINUTES };

/** Pflicht sind nur Datum und Uhrzeit. */
export type ManualInput = { date: string; time: string; name?: string; phone?: string; email?: string; type?: string; minutes?: number; note?: string };

/** Termin von Hand eintragen. Ohne E-Mail-Adresse geht keine Nachricht an den Kunden. */
export async function manualEntry(input: ManualInput, now = Date.now()): Promise<"ok" | "ok_mailed" | "invalid" | "past" | "taken" | "send_failed"> {
  const name = (input.name ?? "").trim().replace(/\s+/g, " ");
  const email = (input.email ?? "").trim();
  const phone = (input.phone ?? "").trim();
  const note = (input.note ?? "").trim();
  const type = input.type ?? "";
  const minutes = input.minutes ?? DEFAULT_MANUAL_MINUTES;
  if (!isDate(input.date) || !isTime(input.time) || !MANUAL_MINUTES.includes(minutes)) return "invalid";
  if (type && !Object.prototype.hasOwnProperty.call(MEETING_TYPES, type)) return "invalid";
  if (name.length > 100 || phone.length > 40 || note.length > 1000) return "invalid";
  if (email && (email.length > 200 || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[A-Za-z]{2,}$/.test(email))) return "invalid";
  if (input.date < utcToZoned(now, TIME_ZONE).date) return "past";
  const res = createManual({ start_utc: zonedToUtc(input.date, input.time, TIME_ZONE), minutes, type: type as MeetingType | "", name, phone, email, comment: note }, now);
  if (!res.ok) return "taken";
  if (!email) return "ok";
  if (!(await sendMail(mailConfirmed(res.termin)))) return "send_failed"; // holt der Wartungslauf nach
  markSent(res.termin.id, "confirmation_sent");
  return "ok_mailed";
}

export type DecisionResult = { ok: true; status: "abgesagt" | "verschoben" } | { ok: false; error: "invalid_link" | "expired_link" | "already_decided" | "send_failed" };

/** Absagen oder Verschieben durch das Büro (Links in der E-Mail an Andreas Tonn). */
export async function decideByToken(token: string, note: string, now = Date.now()): Promise<DecisionResult> {
  const v = verifyToken(token, now);
  if (!v.ok) return { ok: false, error: v.reason === "expired" ? "expired_link" : "invalid_link" };
  const t = v.action === "absagen" || v.action === "verschieben" ? getTermin(v.id) : null;
  if (!t) return { ok: false, error: "invalid_link" };
  const status = v.action === "absagen" ? "abgesagt" : "verschoben";
  const result = await officeDecide(t.id, status, note, now);
  if (result === "already_decided" || result === "send_failed") return { ok: false, error: result };
  return { ok: true, status };
}

/**
 * Sammelmail an Andreas Tonn: um 17:00 die Termine von morgen, um 08:00 die Termine von heute (bestätigte Termine, auch von Hand eingetragene).
 * Ohne Termine wird nichts gesendet. Je Art und Tag genau einmal; verpasste Läufe werden nur im Zeitfenster nachgeholt.
 */
export async function sendDigests(now = Date.now()): Promise<number> {
  const { date, time } = utcToZoned(now, TIME_ZONE);
  const jobs: { kind: "abend" | "morgen"; target: string }[] = [];
  if (time >= TERMIN_CONFIG.digestEveningTime) jobs.push({ kind: "abend", target: addDays(date, 1) });
  if (time >= TERMIN_CONFIG.digestMorningTime && time < TERMIN_CONFIG.digestMorningUntil) jobs.push({ kind: "morgen", target: date });
  let sent = 0;
  for (const { kind, target } of jobs) {
    const key = `${kind}-${target}`;
    if (!claimDigest(key, now)) continue; // schon gesendet (oder geprüft: ohne Termine bleibt der Tag leer)
    const termine = listTermine(zonedToUtc(target, "00:00", TIME_ZONE), zonedToUtc(addDays(target, 1), "00:00", TIME_ZONE), now).filter((t) => t.status === "bestaetigt");
    if (!termine.length) continue;
    if (await sendMail(mailDigest(kind, target, termine))) sent++;
    else releaseDigest(key);
  }
  return sent;
}

/** Periodische Wartung: abgelaufene Reservierungen, nicht versendete E-Mails, Erinnerungen (am Vortag ab 09:00), Löschung nach Aufbewahrungsfrist. */
export async function runMaintenance(now = Date.now()): Promise<{ expired: number; reminded: number; digests: number; purged: number }> {
  const expired = expireHolds(now);
  for (const t of unsentMails(now)) await sendPendingMails(t);
  let reminded = 0;
  for (const t of dueReminders(now)) {
    if (!claimReminder(t.id, now)) continue; // schon von einem anderen Lauf übernommen oder inzwischen geändert
    if (await sendMail(mailReminder(t))) reminded++;
    else releaseReminder(t.id);
  }
  const digests = await sendDigests(now);
  try {
    runBackup(now);
  } catch {
    console.error("[termin] Sicherung der Datenbank fehlgeschlagen"); // beim nächsten Lauf erneut versuchen
  }
  return { expired, reminded, digests, purged: purgeOld(now) };
}
