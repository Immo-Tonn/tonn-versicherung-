// Gemeinsame Validierung (Client und Server). Der Server prüft immer erneut.
import { LIMITS, MEETING_TYPE_KEYS } from "./config.ts";
import { isDate, isTime } from "./slots.ts";

export type BookingInput = {
  type: string;
  date: string;
  time: string;
  name: string;
  phone: string;
  email: string;
  comment: string;
  privacy: unknown;
};
export type BookingErrors = Partial<Record<keyof BookingInput, true>>;

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[A-Za-z]{2,}$/;
const PHONE_RE = /^[+()\d\s\-./]+$/;
const oneOf = (list: readonly string[], v: string) => list.includes(v);

/** Liefert die Felder mit Fehlern; die sichtbaren Meldungen erzeugt die Oberfläche je Sprache. */
export function validateBooking(i: BookingInput): BookingErrors {
  const e: BookingErrors = {};
  if (!oneOf(MEETING_TYPE_KEYS, i.type)) e.type = true;
  if (!isDate(i.date)) e.date = true;
  if (!isTime(i.time)) e.time = true;
  const name = i.name.trim();
  if (!name || name.length > LIMITS.name) e.name = true;
  const email = i.email.trim();
  if (!email || email.length > LIMITS.email || !EMAIL_RE.test(email)) e.email = true;
  const phone = i.phone.trim();
  const digits = phone.replace(/\D/g, "").length;
  if (!phone || phone.length > LIMITS.phone || !PHONE_RE.test(phone) || digits < 6 || digits > 18) e.phone = true;
  if (i.comment.length > LIMITS.comment) e.comment = true;
  if (i.privacy !== true) e.privacy = true;
  return e;
}
