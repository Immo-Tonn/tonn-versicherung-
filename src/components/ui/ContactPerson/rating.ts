import { getGoogleReviews } from "@/lib/google-reviews";
import { reviewSourceLine } from "@/lib/review-count";
import type { Locale } from "@/i18n/config";

const NUMBER_LOCALE: Record<Locale, string> = { de: "de-DE", en: "en-GB", ru: "ru-RU" };

export const ROLE: Record<Locale, string> = { de: "Ihr Ansprechpartner", en: "Your contact", ru: "Ваше контактное лицо" };
export const STARS_ALT: Record<Locale, (v: string) => string> = {
  de: (v) => `${v} von 5 Sternen`,
  en: (v) => `${v} out of 5 stars`,
  ru: (v) => `${v} из 5 звёзд`,
};

/** Google-Bewertung aus derselben Quelle wie auf der Startseite; null ohne Daten (dann entfällt die Zeile, nichts wird erfunden). */
export async function personRating(locale: Locale): Promise<{ value: string; source: string | null } | null> {
  const google = await getGoogleReviews();
  if (!google) return null;
  const value = new Intl.NumberFormat(NUMBER_LOCALE[locale], { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(google.rating);
  return { value, source: reviewSourceLine(google.count, locale) };
}
