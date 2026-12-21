// Deutsche Anzeige von Datum und Uhrzeit (Europe/Berlin) und die Meldungen des internen Bereichs.
import { locale, type Lang } from "@/lib/admin/lang";
import { TIME_ZONE } from "@/lib/termin/config";

const f = (o: Intl.DateTimeFormatOptions, lang: Lang = "de") => new Intl.DateTimeFormat(locale(lang), { timeZone: TIME_ZONE, ...o });
export const time = (ms: number) => f({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(ms);
export const dayLong = (ms: number, lang: Lang = "de") => f({ weekday: "long", day: "numeric", month: "long" }, lang).format(ms);
export const dayShort = (ms: number, lang: Lang = "de") => f({ weekday: "short", day: "2-digit", month: "2-digit" }, lang).format(ms);
export const weekdayShort = (ms: number, lang: Lang = "de") => f({ weekday: "short" }, lang).format(ms).replace(".", "");
/** Kalenderdatum JJJJ-MM-TT als Zeitpunkt für die Anzeige (Mittag, damit kein Zeitzonenwechsel stört) */
export const noon = (date: string) => Date.parse(`${date}T11:00:00Z`);

export const STATUS_LABEL: Record<string, string> = { bestaetigt: "Bestätigt", wartet_auf_bestaetigung: "Wartet auf Kunden", abgesagt: "Abgesagt", verschoben: "Wird neu geplant", abgelaufen: "Abgelaufen" };

export const MESSAGES: Record<string, [text: string, error?: boolean]> = {
  blocked: ["Zeit gesperrt. Die Website bietet sie nicht mehr an."],
  unblocked: ["Sperre aufgehoben."],
  abgesagt: ["Termin abgesagt. Der Kunde wurde per E-Mail informiert."],
  verschoben: ["Der Kunde wurde per E-Mail gebeten, eine neue Zeit zu wählen."],
  ok_no_mail: ["Gespeichert. Keine E-Mail-Adresse vorhanden: bitte telefonisch informieren."],
  already_decided: ["Dieser Termin wurde bereits geändert.", true],
  send_failed: ["Gespeichert, aber die E-Mail konnte nicht gesendet werden. Bitte melden Sie sich beim Kunden.", true],
  added: ["Termin eingetragen. Es wurde keine E-Mail gesendet."],
  added_mailed: ["Termin eingetragen. Der Kunde erhält eine Bestätigung per E-Mail."],
  saved: ["Gespeichert."],
  invalid: ["Bitte prüfen Sie die Eingaben.", true],
  past: ["Das Datum liegt in der Vergangenheit.", true],
  taken: ["Zu dieser Zeit gibt es schon einen Termin.", true],
  password_saved: ["Passwort geändert. Andere Geräte wurden abgemeldet. Bitte aktivieren Sie die Benachrichtigungen neu."],
  password_wrong: ["Das aktuelle Passwort stimmt nicht (oder zu viele Versuche).", true],
  short: ["Das neue Passwort braucht mindestens 10 Zeichen.", true],
  mismatch: ["Die beiden Passwörter stimmen nicht überein.", true],
  email_sent: ["Bitte bestätigen Sie die neue Adresse über den Link in der E-Mail."],
  email_password: ["Das aktuelle Passwort stimmt nicht (oder zu viele Versuche).", true],
  email_invalid: ["Bitte geben Sie eine gültige E-Mail-Adresse an.", true],
  email_taken: ["Diese Adresse wird bereits verwendet.", true],
  email_send_failed: ["Die E-Mail konnte nicht gesendet werden.", true],
};
