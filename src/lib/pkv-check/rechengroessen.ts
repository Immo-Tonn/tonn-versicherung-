/**
 * PKV-Check: alle Zahlen mit Jahr und Quelle an einer Stelle.
 * Jedes Jahr zum 1. Januar prüfen und anpassen. Die Texte in config.ts lesen die Werte von hier.
 */

export type Rechengroesse = {
  /** Wofür die Zahl steht */
  name: string;
  /** Kalenderjahr, für das die Zahl gilt */
  jahr: number;
  /** gilt ab (TT.MM.JJJJ) */
  gueltigAb: string;
  /** Euro pro Jahr */
  proJahr: number;
  /** Euro pro Monat */
  proMonat: number;
  quelle: { label: string; url: string; stand: string };
  /** Hinweis für Andreas Tonn (wird nicht angezeigt) */
  pruefhinweis?: string;
};

/** Allgemeine Versicherungspflichtgrenze (Jahresarbeitsentgeltgrenze, § 6 Abs. 6 SGB V) in der gesetzlichen Krankenversicherung */
export const versicherungspflichtgrenze: Rechengroesse = {
  name: "Versicherungspflichtgrenze (allgemeine Jahresarbeitsentgeltgrenze)",
  jahr: 2027,
  gueltigAb: "01.01.2027",
  proJahr: 84150,
  proMonat: 7012.5,
  quelle: {
    label: "Deutsche Rentenversicherung: Rechengrößen in der Sozialversicherung 2027",
    url: "https://www.deutsche-rentenversicherung.de/DRV/DE/Ueber-uns-und-Presse/Presse/Meldungen/2026/261120-sv-rechengroessen-vo-2027",
    stand: "20.11.2026",
  },
  pruefhinweis:
    "Quelle am 27.12.2026 nicht abrufbar (Wartung der DRV-Website bis 28.12.2026). Die Zahl stimmt mit der Seite „PKV für Angestellte“ (PR #79) und mit Barmer, TK und AOK überein. Für Personen, die schon privat versichert sind, gilt möglicherweise eine andere (besondere) Grenze bzw. eine Bestandsschutz-Regel: bewusst NICHT im PKV-Check genannt, bitte prüfen.",
};

const euro = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

/** „84.150 Euro“ */
export const grenzeJahr = `${euro(versicherungspflichtgrenze.proJahr)} Euro`;
/** „84.150 Euro im Jahr (7.012,50 Euro im Monat)“ */
export const grenzeText = `${euro(versicherungspflichtgrenze.proJahr)} Euro im Jahr (${euro(versicherungspflichtgrenze.proMonat)} Euro im Monat)`;
/** „Ab dem 1. Januar 2027“ */
export const grenzeAb = `Ab dem 1. Januar ${versicherungspflichtgrenze.jahr}`;
