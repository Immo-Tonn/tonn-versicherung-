// Meldung „neue Anfrage“ an das Team (Telegram), wenn ein Besucher selbst das Kontaktformular absendet. Die Anfrage kommt vollständig per E-Mail;
// Telegram erhält NUR Art und Herkunft der Anfrage aus festen Listen: keinen Namen, keine E-Mail-Adresse, keine Telefonnummer, keine Nachricht.
import { sendTelegram } from "../notify/telegram.ts";
import { SITE_HOST } from "./report.ts";

export type LeadInfo = { kind: "kontakt" | "termin"; topic?: string; intent?: string; city?: string; source?: string; locale?: string; when?: string; type?: string };

const KIND: Record<LeadInfo["kind"], string> = { kontakt: "📩 Новая заявка с формы", termin: "📅 Новая запись на онлайн-встречу" };
const INTENT: Record<string, string> = { consultation: "консультация", "offer-review": "проверка предложения", "tariff-review": "проверка тарифа" };
const CITY: Record<string, string> = { muenster: "Мюнстер", duesseldorf: "Дюссельдорф" };

/** Säubert Listenwerte (Buchstaben, Ziffern, Leerzeichen, Bindestrich, Doppelpunkt, Komma, Punkt). */
const safe = (v: string | undefined, max = 60) => (v ?? "").replace(/[^\p{L}\p{N} :,.\-–/()]/gu, "").trim().slice(0, max);

export function buildLeadMessage(info: LeadInfo, now: Date = new Date()): string {
  return [
    `${KIND[info.kind]} · ${SITE_HOST}`,
    info.topic ? `Тема: ${safe(info.topic)}` : null,
    info.type ? `Вид встречи: ${safe(info.type)}` : null,
    info.when ? `Когда: ${safe(info.when)}` : null,
    info.intent ? `Цель: ${INTENT[info.intent] ?? safe(info.intent)}` : null,
    info.city ? `Регион: ${CITY[info.city] ?? safe(info.city)}` : null,
    info.source ? `Со страницы: ${safe(info.source)}` : null,
    info.locale ? `Язык сайта: ${safe(info.locale, 5)}` : null,
    "Подробности пришли на почту.",
    `Время: ${now.toLocaleString("de-DE", { timeZone: "Europe/Berlin" })}`,
  ]
    .filter((l): l is string => l !== null)
    .join("\n");
}

export async function notifyLead(info: LeadInfo): Promise<void> {
  await sendTelegram("lead", buildLeadMessage(info));
}
