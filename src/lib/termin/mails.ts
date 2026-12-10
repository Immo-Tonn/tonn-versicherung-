// Texte der E-Mails (Andreas Tonn: Deutsch; Kunde: Sprache der Beratung de/en/ru). Keine Werbeaussagen.
import { buildIcs } from "./ics.ts";
import { typeLabels, type L } from "./labels.ts";
import { MEETING_TYPES, TIME_ZONE } from "./config.ts";
import type { Mail } from "./mail.ts";
import type { Termin } from "./store.ts";
import type { TokenAction } from "./token.ts";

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

// ---- E-Mail an Andreas Tonn ----
export function mailToAndreas(t: Termin, links: Record<TokenAction, string>, validUntilMs: number): Mail {
  const rows: [string, string][] = [
    ["Termin", `${whenText(t.start_utc, "de")} (${minutes(t)} Minuten)`],
    ["Art", `${typeLabels.de[t.type]} (${minutes(t)} Min.)`],
    ["Name", t.name],
    ["Telefon", t.phone],
    ["E-Mail", t.email],
    ["Kommentar", t.comment || "–"],
    ["Seitensprache", t.ui_locale],
  ];
  const until = new Intl.DateTimeFormat("de-DE", { timeZone: TIME_ZONE, dateStyle: "short", timeStyle: "short" }).format(new Date(validUntilMs));
  const text = [
    "Neue Terminanfrage über die Website.",
    "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    `Bestätigen: ${links.bestaetigen}`,
    `Ablehnen: ${links.ablehnen}`,
    `Anderen Zeitpunkt vorschlagen: ${links.vorschlag}`,
    "",
    `Die Links sind bis ${until} Uhr gültig. Danach verfällt die Anfrage und der Zeitraum wird wieder angeboten.`,
  ].join("\n");
  const btn = (href: string, label: string, bg: string) => `<a href="${esc(href)}" style="display:inline-block;margin:4px 8px 4px 0;padding:11px 18px;background:${bg};color:#ffffff;text-decoration:none;border-radius:4px;font-weight:bold">${esc(label)}</a>`;
  const html =
    `<div style="font-family:Arial,sans-serif;font-size:14px;color:#0b2540"><p><strong>Neue Terminanfrage über die Website</strong></p>` +
    `<table cellpadding="6" style="font-size:14px">${rows.map(([k, v]) => `<tr><td valign="top"><strong>${esc(k)}</strong></td><td>${esc(v).replace(/\n/g, "<br>")}</td></tr>`).join("")}</table>` +
    `<p style="margin-top:18px">${btn(links.bestaetigen, "Bestätigen", "#1f6f43")}${btn(links.ablehnen, "Ablehnen", "#8a2230")}${btn(links.vorschlag, "Anderen Zeitpunkt vorschlagen", "#0b2540")}</p>` +
    `<p style="color:#555">Die Links sind bis ${esc(until)} Uhr gültig. Danach verfällt die Anfrage und der Zeitraum wird wieder angeboten.</p></div>`;
  return { to: OFFICE.email, subject: `Terminanfrage: ${typeLabels.de[t.type]}, ${whenText(t.start_utc, "de")}`, text, html, replyTo: t.email };
}

// ---- E-Mails an den Kunden ----
const T = {
  de: {
    hello: (n: string) => `Guten Tag ${n},`,
    sign: "Mit freundlichen Grüßen\nAndreas Tonn\nVersicherungsbüro Tonn",
    when: "Termin",
    duration: (m: number) => `${m} Minuten`,
    confirmedSubject: (w: string) => `Ihr Termin ist bestätigt: ${w}`,
    confirmedIntro: "vielen Dank für Ihre Anfrage. Ich habe Ihren Termin bestätigt.",
    call: `Wir rufen Sie zum vereinbarten Zeitpunkt unter der angegebenen Nummer an. Wünschen Sie ein Videogespräch oder einen Termin im Büro (${OFFICE.address}), antworten Sie einfach auf diese E-Mail.`,
    changes: `Falls Sie den Termin ändern oder absagen möchten, rufen Sie uns bitte an (${OFFICE.phone}) oder antworten Sie auf diese E-Mail.`,
    ics: "Im Anhang finden Sie eine Kalenderdatei (.ics).",
    declinedSubject: "Ihre Terminanfrage",
    declinedBody: (w: string) => `vielen Dank für Ihre Anfrage. Der gewünschte Zeitpunkt (${w}) ist leider nicht möglich. Bitte wählen Sie einen anderen Termin:`,
    altSubject: "Terminvorschlag zu Ihrer Anfrage",
    altBody: (w: string) => `vielen Dank für Ihre Anfrage für ${w}. Dieser Zeitpunkt passt leider nicht. Mein Vorschlag:`,
    altReply: "Wenn der Vorschlag für Sie passt, antworten Sie bitte auf diese E-Mail. Alternativ können Sie online einen anderen Termin wählen:",
    reminderSubject: (w: string) => `Erinnerung: Ihr Termin morgen, ${w}`,
    reminderBody: "ich erinnere Sie an unseren Termin:",
  },
  en: {
    hello: (n: string) => `Dear ${n},`,
    sign: "Kind regards\nAndreas Tonn\nVersicherungsbüro Tonn",
    when: "Appointment",
    duration: (m: number) => `${m} minutes`,
    confirmedSubject: (w: string) => `Your appointment is confirmed: ${w}`,
    confirmedIntro: "thank you for your request. I have confirmed your appointment.",
    call: `We will call you at the agreed time on the number you gave us. If you would prefer a video call or an appointment at the office (${OFFICE.address}), simply reply to this e-mail.`,
    changes: `If you would like to change or cancel the appointment, please call us (${OFFICE.phone}) or reply to this e-mail.`,
    ics: "A calendar file (.ics) is attached.",
    declinedSubject: "Your appointment request",
    declinedBody: (w: string) => `thank you for your request. Unfortunately the requested time (${w}) is not possible. Please choose another time:`,
    altSubject: "Proposed time for your request",
    altBody: (w: string) => `thank you for your request for ${w}. Unfortunately this time does not work. My proposal:`,
    altReply: "If the proposal suits you, please reply to this e-mail. Alternatively, you can choose another time online:",
    reminderSubject: (w: string) => `Reminder: your appointment tomorrow, ${w}`,
    reminderBody: "this is a reminder of our appointment:",
  },
  ru: {
    hello: (n: string) => `Здравствуйте, ${n}!`,
    sign: "С уважением,\nАндреас Тонн\nVersicherungsbüro Tonn",
    when: "Встреча",
    duration: (m: number) => `${m} минут`,
    confirmedSubject: (w: string) => `Ваша встреча подтверждена: ${w}`,
    confirmedIntro: "благодарю за вашу заявку. Встреча подтверждена.",
    call: `Мы позвоним вам в назначенное время по указанному номеру. Если вы предпочитаете видеозвонок или встречу в офисе (${OFFICE.address}), просто ответьте на это письмо.`,
    changes: `Если вы хотите перенести или отменить встречу, позвоните нам (${OFFICE.phone}) или ответьте на это письмо.`,
    ics: "Файл календаря (.ics) приложен к письму.",
    declinedSubject: "Ваша заявка на встречу",
    declinedBody: (w: string) => `благодарю за вашу заявку. К сожалению, выбранное время (${w}) не подходит. Пожалуйста, выберите другое время:`,
    altSubject: "Предложение по времени встречи",
    altBody: (w: string) => `благодарю за вашу заявку на ${w}. К сожалению, это время не подходит. Моё предложение:`,
    altReply: "Если предложение вам подходит, ответьте на это письмо. Либо выберите другое время онлайн:",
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

export function mailDeclined(t: Termin): Mail {
  const l = lang(t);
  const x = T[l];
  return wrap(t.email, x.declinedSubject, [x.hello(t.name), x.declinedBody(whenText(t.start_utc, l)), bookingUrl(l), x.sign]);
}

export function mailAlternative(t: Termin, proposal: string): Mail {
  const l = lang(t);
  const x = T[l];
  return wrap(t.email, x.altSubject, [x.hello(t.name), x.altBody(whenText(t.start_utc, l)), proposal, `${x.altReply}\n${bookingUrl(l)}`, x.sign]);
}

export function mailReminder(t: Termin): Mail {
  const l = lang(t);
  const x = T[l];
  return wrap(t.email, x.reminderSubject(whenText(t.start_utc, l)), [x.hello(t.name), x.reminderBody, details(t, l), x.changes, x.sign]);
}
