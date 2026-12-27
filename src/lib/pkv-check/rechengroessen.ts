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
    "Bestätigt am 27.12.2026 im Gesetzestext § 6 Abs. 6 Satz 5 SGB V (gesetze-im-internet.de: „gesondert in Höhe von 84 150 Euro fest“). DRV-Meldung selbst am 27.12.2026 nicht abrufbar (Wartung bis 28.12.2026).",
};

/**
 * Besondere Grenze 2027 für Angestellte, die am 31.12.2026 wegen ihres Einkommens versicherungsfrei
 * und schon privat versichert waren (§ 6 Abs. 8 SGB V).
 */
export const besondereGrenzeBestand = {
  name: "Besondere Jahresarbeitsentgeltgrenze (§ 6 Abs. 8 SGB V)",
  jahr: 2027,
  stichtag: "31. Dezember 2026",
  proJahr: 80550,
  quelle: { label: "§ 6 SGB V (gesetze-im-internet.de)", url: "https://www.gesetze-im-internet.de/sgb_5/__6.html", stand: "27.12.2026" },
  pruefhinweis:
    "Am 27.12.2026 im Gesetzestext geprüft: § 6 Abs. 8 SGB V nennt den Stichtag 31. Dezember 2026 und für 2027 80 550 Euro. Daneben gibt es § 6 Abs. 7 SGB V für Angestellte, die schon am 31.12.2002 privat versichert waren: für 2027 72 900 Euro. Diese Gruppe nennt der Text nur allgemein („kann eine andere Grenze gelten“), ohne Zahl. Bitte bestätigen.",
} as const;

const euro = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

/** „84.150 Euro“ */
export const grenzeJahr = `${euro(versicherungspflichtgrenze.proJahr)} Euro`;
/** „84.150 Euro im Jahr (7.012,50 Euro im Monat)“ */
export const grenzeText = `${euro(versicherungspflichtgrenze.proJahr)} Euro im Jahr (${euro(versicherungspflichtgrenze.proMonat)} Euro im Monat)`;
/** „Ab dem 1. Januar 2027“ */
export const grenzeAb = `Ab dem 1. Januar ${versicherungspflichtgrenze.jahr}`;

/** „80.550 Euro“ */
export const besondereGrenzeJahr = `${euro(besondereGrenzeBestand.proJahr)} Euro`;
