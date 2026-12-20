/** Beschriftungen der Anliegen-Zusammenfassung über dem Kontaktformular (EN/RU). Deutsch: LABELS_DE in src/lib/contact/context.ts. */
import type { ContextLabels } from "@/lib/contact/context";

export const contextLabels: Record<"en" | "ru", ContextLabels> = {
  en: {
    lead: "Your request:",
    region: "Region of the offer",
    topic: { pkv: "PKV consultation", bu: "Consultation on occupational disability insurance", kapitalanlage: "Consultation on investments", weitere: "Consultation on other insurance" },
    audienceFor: { beamte: "for civil servants (Beamte)", angestellte: "for employees", selbststaendige: "for self-employed people", "bereits-versichert": "for people already privately insured" },
    audienceShort: { beamte: "civil servants (Beamte)", angestellte: "employees", selbststaendige: "self-employed", "bereits-versichert": "already privately insured" },
    intent: { pkv: { consultation: "PKV consultation", "offer-review": "Have a PKV offer reviewed", "tariff-review": "Have a PKV tariff reviewed" } },
    city: { muenster: "Münster", duesseldorf: "Düsseldorf" },
  },
  ru: {
    lead: "Ваш запрос:",
    region: "Регион предложения",
    topic: { pkv: "консультация по PKV", bu: "консультация по страхованию на случай потери трудоспособности", kapitalanlage: "консультация по капиталовложениям", weitere: "консультация по другим видам страхования" },
    audienceFor: { beamte: "для государственных служащих (Beamte)", angestellte: "для наёмных работников", selbststaendige: "для самозанятых", "bereits-versichert": "для уже застрахованных в PKV" },
    audienceShort: { beamte: "Beamte", angestellte: "наёмные работники", selbststaendige: "самозанятые", "bereits-versichert": "уже застрахованы в PKV" },
    intent: { pkv: { consultation: "консультация по PKV", "offer-review": "проверка предложения PKV", "tariff-review": "проверка тарифа PKV" } },
    city: { muenster: "Мюнстер", duesseldorf: "Дюссельдорф" },
  },
};
