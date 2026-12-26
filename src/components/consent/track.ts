import { getConsentSnapshot } from "./consent-store";

const ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

type Win = Window & { gtag?: (...args: unknown[]) => void } & Record<string, unknown>;

/** Erlaubte Ereignis-Parameter: nur Listenwerte aus src/lib/contact/context.ts (Thema, Zielgruppe, Ziel, Region, Herkunft). */
const PARAM_KEYS = ["topic", "audience", "intent", "city", "source"] as const;

/**
 * Sendet ein Google-Analytics-Ereignis nur, wenn Analytics freigegeben und geladen ist (sonst passiert nichts).
 * Parameter sind auf feste Listenwerte (Thema, Zielgruppe, Ziel, Region, Herkunft) begrenzt; es werden weder Formularwerte noch Kontaktdaten übertragen.
 * click_cta = Klick auf eine Schaltfläche zum Formular, click_phone = Anrufabsicht, generate_lead = vom Server bestätigte Anfrage.
 * quiz_start / quiz_complete / quiz_cta = PKV-Check (immer ohne Parameter: keine Antworten, keine Verzweigung).
 */
export function trackEvent(
  name: "generate_lead" | "termin_angefragt" | "click_phone" | "click_email" | "click_cta" | "quiz_start" | "quiz_complete" | "quiz_cta",
  params?: Record<string, string>,
) {
  if (!ID || typeof window === "undefined") return;
  const w = window as unknown as Win;
  if (!getConsentSnapshot().analytics || w[`ga-disable-${ID}`] === true || typeof w.gtag !== "function") return;
  const safe = Object.fromEntries(PARAM_KEYS.filter((k) => typeof params?.[k] === "string").map((k) => [k, params![k]]));
  if (Object.keys(safe).length) w.gtag("event", name, safe);
  else w.gtag("event", name);
}
