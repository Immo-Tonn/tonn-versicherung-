// Texte der E-Mails (Andreas Tonn: Deutsch; Kunde: Sprache der Beratung de/en/ru). Keine Werbeaussagen.
import { buildIcs } from "./ics.ts";
import { typeLabels, type L } from "./labels.ts";
import { HOLD_MINUTES, MEETING_TYPES, TIME_ZONE } from "./config.ts";
import type { Mail } from "./mail.ts";
import type { Termin } from "./store.ts";

export const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tonn-versicherung.de";
const OFFICE = { phone: "0251 62560763", mobile: "0174 3454419", email: "andreas@tonn-versicherung.de", address: "Sessendrupweg 54, 48161 Münster" };
const LOCALE: Record<L, string> = { de: "de-DE", en: "en-GB", ru: "ru-RU" };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

export function whenText(startMs: number, lang: L): string {
  const date = new Intl.DateTimeFormat(LOCALE[lang], { timeZone: TIME_ZONE, weekday: "long", day: "2-digit", month: "long", year: "numeric" }).format(new Date(startMs));
  const time = new Intl.DateTimeFormat(LOCALE[lang], { timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(startMs));
  return lang === "de" ? `${date}, ${time} Uhr` : lang === "ru" ? `${date}, ${time}` : `${date}, ${time}`;
}
const tzNote: Record<L, string> = { de: "(deutsche Ortszeit)", en: "(German local time)", ru: "(время Германии)" };
/** Sprache der Kunden-E-Mails: Sprache der Seite, auf der gebucht wurde */
const lang = (t: Termin): L => (t.ui_locale === "en" || t.ui_locale === "ru" ? t.ui_locale : "de");
const minutes = (t: Termin) => MEETING_TYPES[t.type].minutes;

const button = (href: string, label: string, bg: string) => `<a href="${esc(href)}" style="display:inline-block;margin:4px 8px 4px 0;padding:11px 18px;background:${bg};color:#ffffff;text-decoration:none;border-radius:4px;font-weight:bold">${esc(label)}</a>`;

// ---- E-Mail an Andreas Tonn (nach der Bestätigung durch den Kunden) ----
export function mailToOffice(t: Termin, links: { verschieben: string; absagen: string }): Mail {
  const rows: [string, string][] = [
    ["Termin", `${whenText(t.start_utc, "de")} (${minutes(t)} Minuten)`],
    ["Art", `${typeLabels.de[t.type]} (${minutes(t)} Min.)`],
    ["Name", t.name],
    ["Telefon", t.phone],
    ["E-Mail", t.email],
    ["Kommentar", t.comment || "–"],
    ["Seitensprache", t.ui_locale],
  ];
  const info = "Der Kunde hat den Termin per E-Mail bestätigt. Sie müssen nichts bestätigen. Nur falls der Termin nicht passt:";
  const text = ["Neuer Termin über die Website.", "", ...rows.map(([k, v]) => `${k}: ${v}`), "", info, `Verschieben: ${links.verschieben}`, `Absagen: ${links.absagen}`].join("\n");
  const html =
    `<div style="font-family:Arial,sans-serif;font-size:14px;color:#0b2540"><p><strong>Neuer Termin über die Website</strong></p>` +
    `<table cellpadding="6" style="font-size:14px">${rows.map(([k, v]) => `<tr><td valign="top"><strong>${esc(k)}</strong></td><td>${esc(v).replace(/\n/g, "<br>")}</td></tr>`).join("")}</table>` +
    `<p style="margin-top:18px">${esc(info)}</p><p>${button(links.verschieben, "Verschieben", "#0b2540")}${button(links.absagen, "Absagen", "#8a2230")}</p></div>`;
  return { to: OFFICE.email, subject: `Neuer Termin: ${typeLabels.de[t.type]}, ${whenText(t.start_utc, "de")}`, text, html, replyTo: t.email };
}

// ---- E-Mails an den Kunden ----
const T = {
  de: {
    hello: (n: string) => `Guten Tag ${n},`,
    sign: "Mit freundlichen Grüßen\nAndreas Tonn\nVersicherungsbüro Tonn",
    when: "Termin",
    duration: (m: number) => `${m} Minuten`,
    confirmedSubject: (w: string) => `Ihr Termin ist bestätigt: ${w}`,
    confirmedIntro: "Ihr Termin ist bestätigt.",
    call: `Wir rufen Sie zum vereinbarten Zeitpunkt unter der angegebenen Nummer an. Wünschen Sie ein Videogespräch oder einen Termin im Büro (${OFFICE.address}), antworten Sie einfach auf diese E-Mail.`,
    changes: `Falls Sie den Termin ändern oder absagen möchten, rufen Sie uns bitte an (${OFFICE.phone}) oder antworten Sie auf diese E-Mail.`,
    ics: "Im Anhang finden Sie eine Kalenderdatei (.ics).",
    verifySubject: "Bitte bestätigen Sie Ihren Termin",
    verifyHello: "Guten Tag,",
    verifyIntro: `Sie haben auf unserer Website einen Termin ausgewählt. Bitte bestätigen Sie ihn innerhalb von ${HOLD_MINUTES} Minuten. So lange ist die Zeit für Sie reserviert.`,
    verifyButton: "Termin bestätigen",
    verifyNote: "Der Link kann nur einmal genutzt werden. Wenn Sie keinen Termin ausgewählt haben, müssen Sie nichts tun.",
    cancelledSubject: "Ihr Termin muss leider entfallen",
    cancelledBody: (w: string) => `leider müssen wir Ihren Termin am ${w} absagen. Bitte entschuldigen Sie die Unannehmlichkeiten. Hier können Sie eine andere Zeit wählen:`,
    rescheduleSubject: "Bitte wählen Sie eine neue Zeit für Ihren Termin",
    rescheduleBody: (w: string) => `Ihr Termin am ${w} lässt sich leider nicht wie geplant durchführen. Bitte wählen Sie eine andere Zeit:`,
    removeIcs: "Falls Sie den Termin in Ihren Kalender übernommen haben, löschen Sie bitte den bisherigen Eintrag.",
    reminderSubject: (w: string) => `Erinnerung: Ihr Termin morgen, ${w}`,
    reminderBody: "ich erinnere Sie an unseren Termin:",
  },
  en: {
    hello: (n: string) => `Dear ${n},`,
    sign: "Kind regards\nAndreas Tonn\nVersicherungsbüro Tonn",
    when: "Appointment",
    duration: (m: number) => `${m} minutes`,
    confirmedSubject: (w: string) => `Your appointment is confirmed: ${w}`,
    confirmedIntro: "your appointment is confirmed.",
    call: `We will call you at the agreed time on the number you gave us. If you would prefer a video call or an appointment at the office (${OFFICE.address}), simply reply to this e-mail.`,
    changes: `If you would like to change or cancel the appointment, please call us (${OFFICE.phone}) or reply to this e-mail.`,
    ics: "A calendar file (.ics) is attached.",
    verifySubject: "Please confirm your appointment",
    verifyHello: "Hello,",
    verifyIntro: `you selected an appointment on our website. Please confirm it within ${HOLD_MINUTES} minutes. The time is reserved for you for that long.`,
    verifyButton: "Confirm appointment",
    verifyNote: "The link can only be used once. If you did not select an appointment, you do not need to do anything.",
    cancelledSubject: "Your appointment has to be cancelled",
    cancelledBody: (w: string) => `unfortunately we have to cancel your appointment on ${w}. We apologise for the inconvenience. You can choose another time here:`,
    rescheduleSubject: "Please choose a new time for your appointment",
    rescheduleBody: (w: string) => `unfortunately your appointment on ${w} cannot take place as planned. Please choose another time:`,
    removeIcs: "If you added the appointment to your calendar, please delete the previous entry.",
    reminderSubject: (w: string) => `Reminder: your appointment tomorrow, ${w}`,
    reminderBody: "this is a reminder of our appointment:",
  },
  ru: {
    hello: (n: string) => `Здравствуйте, ${n}!`,
    sign: "С уважением,\nАндреас Тонн\nVersicherungsbüro Tonn",
    when: "Встреча",
    duration: (m: number) => `${m} минут`,
    confirmedSubject: (w: string) => `Ваша встреча подтверждена: ${w}`,
    confirmedIntro: "ваша встреча подтверждена.",
    call: `Мы позвоним вам в назначенное время по указанному номеру. Если вы предпочитаете видеозвонок или встречу в офисе (${OFFICE.address}), просто ответьте на это письмо.`,
    changes: `Если вы хотите перенести или отменить встречу, позвоните нам (${OFFICE.phone}) или ответьте на это письмо.`,
    ics: "Файл календаря (.ics) приложен к письму.",
    verifySubject: "Пожалуйста, подтвердите вашу встречу",
    verifyHello: "Здравствуйте!",
    verifyIntro: `Вы выбрали время встречи на нашем сайте. Пожалуйста, подтвердите его в течение ${HOLD_MINUTES} минут: на этот срок время зарезервировано за вами.`,
    verifyButton: "Подтвердить встречу",
    verifyNote: "Ссылкой можно воспользоваться только один раз. Если вы не выбирали встречу, ничего делать не нужно.",
    cancelledSubject: "Вашу встречу, к сожалению, пришлось отменить",
    cancelledBody: (w: string) => `к сожалению, мы вынуждены отменить вашу встречу ${w}. Приносим извинения за неудобства. Выбрать другое время можно здесь:`,
    rescheduleSubject: "Пожалуйста, выберите новое время встречи",
    rescheduleBody: (w: string) => `к сожалению, встречу ${w} не получится провести, как запланировано. Пожалуйста, выберите другое время:`,
    removeIcs: "Если вы добавили встречу в свой календарь, удалите, пожалуйста, прежнюю запись.",
    reminderSubject: (w: string) => `Напоминание: ваша встреча завтра, ${w}`,
    reminderBody: "напоминаю о нашей встрече:",
  },
} as const;

const bookingUrl = (l: L) => `${SITE}${l === "de" ? "" : `/${l}`}/termin`;
const wrap = (to: string, subject: string, paragraphs: string[]): Mail => ({
  to,
  subject,
  text: paragraphs.join("\n\n"),
  html: `<div style="font-family:Arial,sans-serif;font-size:14px;color:#0b2540">${paragraphs.map((p) => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`).join("")}</div>`,
  replyTo: OFFICE.email,
});

function details(t: Termin, l: L): string {
  const x = T[l];
  return [`${x.when}: ${whenText(t.start_utc, l)} ${tzNote[l]}`, `${typeLabels[l][t.type]}, ${x.duration(minutes(t))}`].join("\n");
}

export function mailConfirmed(t: Termin): Mail {
  const l = lang(t);
  const x = T[l];
  const m = wrap(t.email, x.confirmedSubject(whenText(t.start_utc, l)), [x.hello(t.name), x.confirmedIntro, details(t, l), x.call, `${x.changes}\n${x.ics}`, x.sign]);
  const ics = buildIcs({
    uid: t.id,
    startMs: t.start_utc,
    endMs: t.end_utc,
    summary: `${typeLabels[l][t.type]} – Versicherungsbüro Tonn`,
    description: `${x.duration(minutes(t))}. ${x.call}`,
    location: "Telefon",
    organizerEmail: OFFICE.email,
  });
  return { ...m, attachments: [{ filename: "termin.ics", content: Buffer.from(ics).toString("base64"), contentType: "text/calendar" }] };
}

/** Erste E-Mail an den Kunden: Link zum Bestätigen. Bewusst ohne Name und Kommentar, weil die Adresse noch nicht bestätigt ist (Schutz vor Missbrauch). */
export function mailPleaseConfirm(t: Termin, link: string): Mail {
  const l = lang(t);
  const x = T[l];
  const m = wrap(t.email, x.verifySubject, [x.verifyHello, x.verifyIntro, details(t, l), `${x.verifyButton}: ${link}`, x.verifyNote, x.sign]);
  return { ...m, html: m.html!.replace(esc(`${x.verifyButton}: ${link}`), button(link, x.verifyButton, "#1f6f43")) };
}

export function mailCancelled(t: Termin): Mail {
  const l = lang(t);
  const x = T[l];
  return wrap(t.email, x.cancelledSubject, [x.hello(t.name), x.cancelledBody(whenText(t.start_utc, l)), bookingUrl(l), x.removeIcs, x.sign]);
}

export function mailReschedule(t: Termin, note: string): Mail {
  const l = lang(t);
  const x = T[l];
  return wrap(t.email, x.rescheduleSubject, [x.hello(t.name), x.rescheduleBody(whenText(t.start_utc, l)), bookingUrl(l), ...(note ? [note] : []), x.removeIcs, x.sign]);
}

export function mailReminder(t: Termin): Mail {
  const l = lang(t);
  const x = T[l];
  return wrap(t.email, x.reminderSubject(whenText(t.start_utc, l)), [x.hello(t.name), x.reminderBody, details(t, l), x.changes, x.sign]);
}
