// Texte der E-Mails (Andreas Tonn: Deutsch; Kunde: Sprache der Beratung de/en/ru). Keine Werbeaussagen.
import { buildIcs } from "./ics.ts";
import { typeName, type L } from "./labels.ts";
import { TIME_ZONE } from "./config.ts";
import { holdLabel } from "./hold.ts";
import { officeCc, type Mail } from "./mail.ts";
import type { Termin } from "./store.ts";
import { createToken } from "./token.ts";

export const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tonn-versicherung.de";
const OFFICE = { phone: "0251 62560763", mobile: "0174 3454419", email: "andreas@tonn-versicherung.de", address: "Sessendrupweg 54, 48161 Münster" };
/** Postfach, in dem Andreas Tonn die Büro-Mails erhält (Neuer Termin, Absage, Tagesübersicht). Antworten der Kunden und der Organisator der Kalenderdatei bleiben bei OFFICE.email. */
const INBOX = "tonn_andreas@web.de";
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
const minutes = (t: Termin) => Math.round((t.end_utc - t.start_utc) / 60_000);
/** Anrede; ohne Namen (Handeintrag) neutral */
const greet = (t: Termin, l: L) => (t.name ? T[l].hello(t.name) : T[l].verifyHello);

const button = (href: string, label: string, bg: string) => `<a href="${esc(href)}" style="display:inline-block;margin:4px 8px 4px 0;padding:11px 18px;background:${bg};color:#ffffff;text-decoration:none;border-radius:4px;font-weight:bold">${esc(label)}</a>`;

// ---- E-Mail an Andreas Tonn (nach der Bestätigung durch den Kunden) ----
export function mailToOffice(t: Termin, links: { verschieben: string; absagen: string }): Mail {
  const rows: [string, string][] = [
    ["Termin", `${whenText(t.start_utc, "de")} (${minutes(t)} Minuten)`],
    ["Art", `${typeName(t.type, "de")} (${minutes(t)} Min.)`],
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
  return { to: INBOX, subject: `Neuer Termin: ${typeName(t.type, "de")}, ${whenText(t.start_utc, "de")}`, text, html, replyTo: t.email, cc: officeCc() };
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
    changes: `Falls Sie den Termin verschieben möchten, rufen Sie uns bitte an (${OFFICE.phone}) oder antworten Sie auf diese E-Mail.`,
    cancelHint: "Falls Sie nicht teilnehmen können, sagen Sie den Termin bitte über diesen Link ab. Er gilt bis zum Beginn des Termins.",
    cancelLink: "Termin absagen",
    ownCancelSubject: "Ihre Absage ist eingegangen",
    ownCancelBody: (w: string) => `Sie haben Ihren Termin am ${w} abgesagt. Wenn Sie möchten, können Sie hier eine andere Zeit wählen:`,
    ics: "Im Anhang finden Sie eine Kalenderdatei (.ics).",
    verifySubject: "Bitte bestätigen Sie Ihren Termin",
    verifyHello: "Guten Tag,",
    verifyIntro: (n: number) => `Sie haben auf unserer Website einen Termin ausgewählt. Bitte bestätigen Sie ihn innerhalb von ${holdLabel(n, "de")}. So lange ist die Zeit für Sie reserviert.`,
    verifyButton: "Termin bestätigen",
    verifyNote: "Der Link kann nur einmal genutzt werden. Wenn Sie keinen Termin ausgewählt haben, müssen Sie nichts tun.",
    cancelledSubject: "Ihr Termin muss leider entfallen",
    cancelledBody: (w: string) => `leider müssen wir Ihren Termin am ${w} absagen. Bitte entschuldigen Sie die Unannehmlichkeiten. Hier können Sie eine andere Zeit wählen:`,
    rescheduleSubject: "Bitte wählen Sie eine neue Zeit für Ihren Termin",
    rescheduleBody: (w: string) => `Ihr Termin am ${w} lässt sich leider nicht wie geplant durchführen. Bitte wählen Sie eine andere Zeit:`,
    removeIcs: "Falls Sie den Termin in Ihren Kalender übernommen haben, löschen Sie bitte den bisherigen Eintrag.",
    reminderSubject: (w: string) => `Erinnerung an Ihren Termin: ${w}`,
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
    changes: `If you would like to move the appointment, please call us (${OFFICE.phone}) or reply to this e-mail.`,
    cancelHint: "If you cannot attend, please cancel the appointment using this link. It works until the appointment begins.",
    cancelLink: "Cancel appointment",
    ownCancelSubject: "We have received your cancellation",
    ownCancelBody: (w: string) => `you cancelled your appointment on ${w}. If you like, you can choose another time here:`,
    ics: "A calendar file (.ics) is attached.",
    verifySubject: "Please confirm your appointment",
    verifyHello: "Hello,",
    verifyIntro: (n: number) => `you selected an appointment on our website. Please confirm it within ${holdLabel(n, "en")}. The time is reserved for you for that long.`,
    verifyButton: "Confirm appointment",
    verifyNote: "The link can only be used once. If you did not select an appointment, you do not need to do anything.",
    cancelledSubject: "Your appointment has to be cancelled",
    cancelledBody: (w: string) => `unfortunately we have to cancel your appointment on ${w}. We apologise for the inconvenience. You can choose another time here:`,
    rescheduleSubject: "Please choose a new time for your appointment",
    rescheduleBody: (w: string) => `unfortunately your appointment on ${w} cannot take place as planned. Please choose another time:`,
    removeIcs: "If you added the appointment to your calendar, please delete the previous entry.",
    reminderSubject: (w: string) => `Reminder of your appointment: ${w}`,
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
    changes: `Если вы хотите перенести встречу, позвоните нам (${OFFICE.phone}) или ответьте на это письмо.`,
    cancelHint: "Если вы не сможете прийти, отмените, пожалуйста, встречу по этой ссылке. Она действует до начала встречи.",
    cancelLink: "Отменить встречу",
    ownCancelSubject: "Ваша отмена получена",
    ownCancelBody: (w: string) => `вы отменили встречу ${w}. При желании выбрать другое время можно здесь:`,
    ics: "Файл календаря (.ics) приложен к письму.",
    verifySubject: "Пожалуйста, подтвердите вашу встречу",
    verifyHello: "Здравствуйте!",
    verifyIntro: (n: number) => `Вы выбрали время встречи на нашем сайте. Пожалуйста, подтвердите его в течение ${holdLabel(n, "ru")}: на этот срок время зарезервировано за вами.`,
    verifyButton: "Подтвердить встречу",
    verifyNote: "Ссылкой можно воспользоваться только один раз. Если вы не выбирали встречу, ничего делать не нужно.",
    cancelledSubject: "Вашу встречу, к сожалению, пришлось отменить",
    cancelledBody: (w: string) => `к сожалению, мы вынуждены отменить вашу встречу ${w}. Приносим извинения за неудобства. Выбрать другое время можно здесь:`,
    rescheduleSubject: "Пожалуйста, выберите новое время встречи",
    rescheduleBody: (w: string) => `к сожалению, встречу ${w} не получится провести, как запланировано. Пожалуйста, выберите другое время:`,
    removeIcs: "Если вы добавили встречу в свой календарь, удалите, пожалуйста, прежнюю запись.",
    reminderSubject: (w: string) => `Напоминание о встрече: ${w}`,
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
  return [`${x.when}: ${whenText(t.start_utc, l)} ${tzNote[l]}`, `${typeName(t.type, l)}, ${x.duration(minutes(t))}`].join("\n");
}

/** Signierter Link zur Absage durch den Kunden; gilt bis zum Beginn des Termins. */
export const cancelUrl = (t: Termin) => `${SITE}/termin/absagen?t=${createToken(t.id, "storno", t.start_utc)}`;
const cancelParagraphs = (t: Termin, l: L) => [T[l].cancelHint, `${T[l].cancelLink}: ${cancelUrl(t)}`];
const withCancelLink = (m: Mail, t: Termin, l: L): Mail => ({ ...m, html: m.html!.replace(esc(`${T[l].cancelLink}: ${cancelUrl(t)}`), button(cancelUrl(t), T[l].cancelLink, "#8a2230")) });

export function mailConfirmed(t: Termin): Mail {
  const l = lang(t);
  const x = T[l];
  const m = withCancelLink(wrap(t.email, x.confirmedSubject(whenText(t.start_utc, l)), [greet(t, l), x.confirmedIntro, details(t, l), ...(t.phone ? [x.call] : []), `${x.changes}\n${x.ics}`, ...cancelParagraphs(t, l), x.sign]), t, l);
  const ics = buildIcs({
    uid: t.id,
    startMs: t.start_utc,
    endMs: t.end_utc,
    summary: `${typeName(t.type, l)} – Versicherungsbüro Tonn`,
    description: t.phone ? `${x.duration(minutes(t))}. ${x.call}` : x.duration(minutes(t)),
    location: "Telefon",
    organizerEmail: OFFICE.email,
  });
  return { ...m, attachments: [{ filename: "termin.ics", content: Buffer.from(ics).toString("base64"), contentType: "text/calendar" }] };
}

/** Erste E-Mail an den Kunden: Link zum Bestätigen. Bewusst ohne Name und Kommentar, weil die Adresse noch nicht bestätigt ist (Schutz vor Missbrauch). */
export function mailPleaseConfirm(t: Termin, link: string): Mail {
  const l = lang(t);
  const x = T[l];
  const m = wrap(t.email, x.verifySubject, [x.verifyHello, x.verifyIntro(Math.floor((t.hold_until - t.created_at) / 60_000)), details(t, l), `${x.verifyButton}: ${link}`, x.verifyNote, x.sign]);
  return { ...m, html: m.html!.replace(esc(`${x.verifyButton}: ${link}`), button(link, x.verifyButton, "#1f6f43")) };
}

/** Kalenderdatei "abgesagt" (gleiche Kennung wie die Bestätigung): Kalender-Apps können den Eintrag damit entfernen. */
function cancelIcs(t: Termin, l: L) {
  const ics = buildIcs({ uid: t.id, startMs: t.start_utc, endMs: t.end_utc, summary: `${typeName(t.type, l)} – Versicherungsbüro Tonn`, description: "", location: "Telefon", organizerEmail: OFFICE.email, cancelled: true });
  return [{ filename: "termin-abgesagt.ics", content: Buffer.from(ics).toString("base64"), contentType: "text/calendar" }];
}

export function mailCancelled(t: Termin): Mail {
  const l = lang(t);
  const x = T[l];
  return { ...wrap(t.email, x.cancelledSubject, [greet(t, l), x.cancelledBody(whenText(t.start_utc, l)), bookingUrl(l), x.removeIcs, x.sign]), attachments: cancelIcs(t, l) };
}

export function mailReschedule(t: Termin, note: string): Mail {
  const l = lang(t);
  const x = T[l];
  return { ...wrap(t.email, x.rescheduleSubject, [greet(t, l), x.rescheduleBody(whenText(t.start_utc, l)), bookingUrl(l), ...(note ? [note] : []), x.removeIcs, x.sign]), attachments: cancelIcs(t, l) };
}

export function mailReminder(t: Termin): Mail {
  const l = lang(t);
  const x = T[l];
  return withCancelLink(wrap(t.email, x.reminderSubject(whenText(t.start_utc, l)), [greet(t, l), x.reminderBody, details(t, l), x.changes, ...cancelParagraphs(t, l), x.sign]), t, l);
}

/** Kurze Bestätigung an den Kunden nach seiner Absage */
export function mailOwnCancel(t: Termin): Mail {
  const l = lang(t);
  const x = T[l];
  return { ...wrap(t.email, x.ownCancelSubject, [greet(t, l), x.ownCancelBody(whenText(t.start_utc, l)), bookingUrl(l), x.removeIcs, x.sign]), attachments: cancelIcs(t, l) };
}

/** Nachricht an das Büro: Der Kunde hat abgesagt */
export function mailOfficeCancelled(t: Termin): Mail {
  const text = [
    "Der Kunde hat den Termin abgesagt. Der Zeitraum ist wieder buchbar; Sie müssen nichts tun.",
    [`Termin: ${whenText(t.start_utc, "de")}`, `Art: ${typeName(t.type, "de")}`, `Name: ${t.name || "–"}`, `Telefon: ${t.phone || "–"}`, `E-Mail: ${t.email || "–"}`].join("\n"),
  ];
  return { ...wrap(INBOX, `Termin abgesagt: ${typeName(t.type, "de")}, ${whenText(t.start_utc, "de")}`, text), replyTo: t.email || OFFICE.email, cc: officeCc() };
}

// ---- Sammelmail an Andreas Tonn: Termine von morgen (Vorabend) oder von heute (früh) ----
export function mailDigest(kind: "abend" | "morgen", date: string, termine: Termin[]): Mail {
  const day = new Intl.DateTimeFormat("de-DE", { timeZone: "UTC", weekday: "long", day: "2-digit", month: "long" }).format(Date.parse(`${date}T12:00:00Z`));
  const clock = (ms: number) => new Intl.DateTimeFormat("de-DE", { timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(ms));
  const count = termine.length === 1 ? "1 Termin" : `${termine.length} Termine`;
  const title = kind === "abend" ? `Ihre Termine morgen, ${day}` : `Ihre Termine heute, ${day}`;
  const link = `${SITE}/admin/tag?d=${date}`;
  const lines = termine.map((t) => {
    const parts = [t.name || "Ohne Name", typeName(t.type, "de"), t.phone, t.email].filter(Boolean);
    return { head: `${clock(t.start_utc)}–${clock(t.end_utc)} Uhr`, body: parts.join(" · "), note: t.comment };
  });
  const text = [title, `${count}:`, "", ...lines.map((l) => `${l.head}  ${l.body}${l.note ? `\n    Notiz: ${l.note}` : ""}`), "", `Tag im internen Bereich öffnen: ${link}`].join("\n");
  const html =
    `<div style="font-family:Arial,sans-serif;font-size:14px;color:#0b2540"><p><strong>${esc(title)}</strong> (${esc(count)})</p>` +
    `<table cellpadding="6" style="font-size:14px">${lines.map((l) => `<tr><td valign="top" style="white-space:nowrap"><strong>${esc(l.head)}</strong></td><td>${esc(l.body)}${l.note ? `<br><span style="color:#5a6b7d">Notiz: ${esc(l.note)}</span>` : ""}</td></tr>`).join("")}</table>` +
    `<p><a href="${esc(link)}">Tag im internen Bereich öffnen</a></p></div>`;
  return { to: INBOX, subject: `${kind === "abend" ? "Termine morgen" : "Termine heute"}: ${count}, ${day}`, text, html };
}
