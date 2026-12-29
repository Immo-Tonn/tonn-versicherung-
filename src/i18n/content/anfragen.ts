// Kleine Texte rund um Anfragen (DE/EN/RU): Antwortzeit, Kurzgespräch-Link, Termin-Schaltfläche der Leiste am Telefon.
// Die Antwortzeit meint die Antwort auf eine Nachricht, nicht die Bestätigung eines Termins.
import type { Locale } from "../config";

export const replyNote: Record<Locale, string> = {
  de: "Antwort während der Geschäftszeiten in der Regel innerhalb von 15 Minuten",
  en: "Reply during business hours, usually within 15 minutes",
  ru: "Ответ в рабочее время, как правило, в течение 15 минут",
};

export const shortCallLabel: Record<Locale, string> = {
  de: "15-Minuten-Kurzgespräch vereinbaren",
  en: "Book a 15-minute call",
  ru: "Записаться на 15-минутную беседу",
};

/** Zweite Schaltfläche der festen Leiste am Telefon (die erste ist „Anrufen“ aus dem Wörterbuch) */
export const barTerminLabel: Record<Locale, string> = { de: "Termin", en: "Appointment", ru: "Запись" };
export const barTerminAria: Record<Locale, string> = {
  de: "Online-Termin vereinbaren",
  en: "Book an online appointment",
  ru: "Записаться онлайн",
};

/** Artikel ohne Kurzgespräch-Hinweis (Kapitalanlage): weder Block im Text noch Link am Ende. */
const WITHOUT_SHORT_CALL = new Set(["grundlagen-kapitalanlage", "streuung-kapitalanlage"]);

/** Frage pro Artikel für den kompakten Block nach dem ersten Abschnitt; null = für diesen Artikel gibt es keinen Block. Ohne Fristangabe, ohne Versprechen. */
const ARTICLE_QUESTION: Record<string, Record<Locale, string>> = {
  "pkv-oder-gkv": {
    de: "Unsicher, ob PKV oder GKV zu Ihnen passt? Besprechen Sie Ihre Situation im Kurzgespräch.",
    en: "Not sure whether private or statutory insurance suits you? Talk it through in a short call.",
    ru: "Не уверены, что вам подходит: PKV или GKV? Обсудите свою ситуацию в короткой беседе.",
  },
  "anonyme-risikovoranfrage": {
    de: "Fragen zur anonymen Risikovoranfrage? Im Kurzgespräch besprechen wir, wie Sie vorgehen können.",
    en: "Questions about the anonymous risk enquiry? In a short call we discuss how you can proceed.",
    ru: "Вопросы об анонимном предварительном запросе? В короткой беседе обсудим, как действовать.",
  },
  "tarifwechsel-pkv": {
    de: "Beitrag gestiegen? Besprechen Sie Ihren Tarif im Kurzgespräch.",
    en: "Premium gone up? Discuss your tariff in a short call.",
    ru: "Взнос вырос? Обсудите свой тариф в короткой беседе.",
  },
  "bu-rente-planen": {
    de: "Wie hoch sollte Ihre BU-Rente sein? Im Kurzgespräch besprechen wir, worauf es ankommt.",
    en: "How high should your disability pension be? In a short call we discuss what matters.",
    ru: "Какой должна быть ваша рента по BU? В короткой беседе обсудим, что важно учесть.",
  },
  "gesundheitsfragen-bu": {
    de: "Unsicher bei den Gesundheitsfragen? Im Kurzgespräch besprechen wir das weitere Vorgehen.",
    en: "Unsure about the health questions? In a short call we discuss the next steps.",
    ru: "Не уверены, как отвечать на вопросы о здоровье? В короткой беседе обсудим дальнейшие шаги.",
  },
  "bu-vertragsbedingungen": {
    de: "Fragen zu den Bedingungen einer BU? Besprechen Sie Ihre Fragen im Kurzgespräch.",
    en: "Questions about the terms of a disability policy? Discuss them in a short call.",
    ru: "Вопросы об условиях BU? Обсудите их в короткой беседе.",
  },
  "berufsunfaehigkeit-ursachen-folgen": {
    de: "Fragen zur Absicherung Ihrer Arbeitskraft? Sprechen Sie mit uns im Kurzgespräch.",
    en: "Questions about protecting your ability to work? Talk to us in a short call.",
    ru: "Вопросы о защите вашей трудоспособности? Обсудите их с нами в короткой беседе.",
  },
};

export const hasShortCall = (slug: string): boolean => !WITHOUT_SHORT_CALL.has(slug);
export const articleQuestion = (slug: string, locale: Locale): string | null => ARTICLE_QUESTION[slug]?.[locale] ?? null;
