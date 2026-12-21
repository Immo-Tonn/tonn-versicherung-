// Bezeichnungen der Terminarten je Sprache (Formular und E-Mails). Gleiche Schlüssel wie in config.ts.
import type { MeetingType } from "./config.ts";

export type L = "de" | "en" | "ru";

export const typeLabels: Record<L, Record<MeetingType, string>> = {
  de: { kurz: "Kurzgespräch", beratung: "Beratungsgespräch" },
  en: { kurz: "Short call", beratung: "Consultation" },
  ru: { kurz: "Короткая беседа", beratung: "Консультация" },
};

/** Bezeichnung eines Termins; im internen Bereich eingetragene Termine haben nicht immer eine Art. */
export const typeName = (type: string, lang: L): string => (type === "kurz" || type === "beratung" ? typeLabels[lang][type] : { de: "Termin", en: "Appointment", ru: "Встреча" }[lang]);
