// Inhalt der E-Mail an das Büro (ohne Versand). Die Route /api/contact ruft das auf; getrennt, damit der Inhalt testbar ist.
import { contextFromBody, contextRows, LABELS_DE, type ContactContext } from "./context.ts";

export const LOCALE_LABELS = { de: "Deutsch (de)", en: "Englisch (en)", ru: "Russisch (ru)" } as const;
export type RequestLocale = keyof typeof LOCALE_LABELS;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const oneLine = (s: string) => s.replace(/[\r\n\t]+/g, " ").trim();

export type MailInput = { topic: string; name: string; email: string; replyVia: string; phone: string; message: string };

export function buildContactMail(input: MailInput, locale: RequestLocale, rawContext: unknown): { subject: string; text: string; html: string; context: ContactContext } {
  const context = contextFromBody(rawContext, input.topic);
  const topic = input.topic || "Kein Thema ausgewählt";
  const phone = oneLine(input.phone);
  const message = input.message.trim() || "Keine zusätzliche Nachricht angegeben.";
  const rows: [string, string][] = [
    ["Thema", topic],
    ...contextRows(context),
    ["Name", oneLine(input.name)],
    ["E-Mail", input.email.trim()],
    ["Antwort per", input.replyVia],
    ["Sprache der Anfrage", LOCALE_LABELS[locale]],
    ...(phone ? ([["Telefon", phone]] as [string, string][]) : []),
  ];
  const text = [...rows.map(([k, v]) => `${k}: ${v}`), "", "Nachricht:", message].join("\n");
  const html =
    `<table cellpadding="6" style="font-family:Arial,sans-serif;font-size:14px">` +
    rows.map(([k, v]) => `<tr><td><strong>${esc(k)}</strong></td><td>${esc(v)}</td></tr>`).join("") +
    `</table><p style="font-family:Arial,sans-serif;font-size:14px"><strong>Nachricht:</strong><br>${esc(message).replace(/\n/g, "<br>")}</p>`;
  // Betreff nur aus festen Listenwerten; bei einem passenden Ziel (Angebot/Tarif prüfen) mit dem Ziel ergänzt
  const goal = context.intent && context.intent !== "consultation" ? ` – ${LABELS_DE.intent.pkv[context.intent]}` : "";
  return { subject: `Kontaktanfrage: ${topic}${goal}`, text, html, context };
}
