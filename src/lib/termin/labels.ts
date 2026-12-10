// Bezeichnungen der Terminarten je Sprache (Formular und E-Mails). Gleiche Schlüssel wie in config.ts.
import type { MeetingType } from "./config.ts";

export type L = "de" | "en" | "ru";

export const typeLabels: Record<L, Record<MeetingType, string>> = {
  de: { kurz: "Kurzgespräch", beratung: "Beratungsgespräch" },
  en: { kurz: "Short call", beratung: "Consultation" },
  ru: { kurz: "Короткая беседа", beratung: "Консультация" },
};
