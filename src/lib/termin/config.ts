/**
 * Konfiguration der Online-Terminbuchung (Version 1). Alle Zeiten sind deutsche Ortszeit (Europe/Berlin), Sommerzeit wird berücksichtigt.
 * Änderungen hier wirken sofort auf die angebotenen Zeiten; bereits gespeicherte Anfragen bleiben unberührt.
 */

export const TIME_ZONE = "Europe/Berlin";

/** Terminarten (zwei Karten im Formular). Dauer in Minuten: hier anpassen, wirkt auf Formular, Zeiten, E-Mails und Kalenderdatei. */
export const MEETING_TYPES = {
  kurz: { minutes: 15 },
  beratung: { minutes: 45 },
} as const;
export type MeetingType = keyof typeof MEETING_TYPES;
export const MEETING_TYPE_KEYS = Object.keys(MEETING_TYPES) as MeetingType[];

/** Wochentag (0 = Sonntag … 6 = Samstag) -> Zeitfenster "HH:MM". Fehlender Wochentag = kein Termin. Wie die Geschäftszeiten auf der Website. */
export const OPENING_HOURS: Record<number, [string, string][]> = {
  1: [["08:00", "20:00"]],
  2: [["08:00", "20:00"]],
  3: [["08:00", "20:00"]],
  4: [["08:00", "20:00"]],
  5: [["08:00", "20:00"]],
  6: [["08:00", "14:00"]],
};

/**
 * Zeiten für die Online-Buchung, solange im internen Bereich nichts anderes gespeichert ist: Montag bis Freitag 9–17 Uhr,
 * Mittagspause 12–13 Uhr, Wochenende geschlossen. Änderbar unter /admin/einstellungen.
 */
export const DEFAULT_WINDOWS: Record<number, [string, string][]> = {
  1: [["09:00", "17:00"]],
  2: [["09:00", "17:00"]],
  3: [["09:00", "17:00"]],
  4: [["09:00", "17:00"]],
  5: [["09:00", "17:00"]],
};

/** Mittagspause an jedem Buchungstag: Termine dürfen sich damit nicht überschneiden; die Zeiten erscheinen im Formular ausgegraut. */
export const DEFAULT_PAUSE: [string, string] = ["12:00", "13:00"];

/**
 * Gesperrte Tage (JJJJ-MM-TT): Urlaub und Feiertage (NRW). Die Liste von Zeit zu Zeit ergänzen (Urlaub hier eintragen).
 * Feiertage 2026/2027 (NRW): Neujahr, Karfreitag, Ostermontag, 1. Mai, Christi Himmelfahrt, Pfingstmontag, Fronleichnam, Tag der Deutschen Einheit, Allerheiligen, Weihnachten.
 */
export const BLOCKED_DATES: string[] = [
  "2026-12-24", // Heiligabend (kein Feiertag, hier gesperrt)
  "2026-12-25",
  "2026-12-26",
  "2026-12-31", // Silvester (kein Feiertag, hier gesperrt)
  "2027-01-01",
  "2027-03-26", // Karfreitag
  "2027-03-29", // Ostermontag
  "2027-05-01",
  "2027-05-06", // Christi Himmelfahrt
  "2027-05-17", // Pfingstmontag
  "2027-05-27", // Fronleichnam
  "2027-10-03",
  "2027-11-01",
  "2027-12-24",
  "2027-12-25",
  "2027-12-26",
  "2027-12-31",
];

/** So lange (Minuten) ist ein Zeitraum nach dem Absenden reserviert; in dieser Zeit muss der Kunde den Link in seiner E-Mail anklicken. */
export const HOLD_MINUTES = 30;

export const TERMIN_CONFIG = {
  /** Raster der angebotenen Startzeiten in Minuten */
  slotStepMinutes: 15,
  /** Pause vor und nach jedem Termin in Minuten */
  bufferMinutes: 15,
  /** frühestens in so vielen Stunden */
  minLeadHours: 24,
  /** höchstens so viele Tage im Voraus (3 Monate) */
  maxDaysAhead: 92,
  /** Erinnerung an den Kunden: am Tag vor dem Termin zu dieser Uhrzeit (deutsche Ortszeit) */
  reminderTime: "09:00",
  /** Sammelmail an Andreas Tonn: am Vorabend um diese Uhrzeit (Termine von morgen) … */
  digestEveningTime: "17:00",
  /** … und am Tag selbst um diese Uhrzeit (Termine von heute); nachgeholt nur bis zur Uhrzeit "digestMorningUntil" (deutsche Ortszeit) */
  digestMorningTime: "08:00",
  digestMorningUntil: "13:00",
  /** Aufbewahrung der Anfragen in Monaten (ab Termin- bzw. Anfragedatum, je nachdem, was später ist), danach automatische Löschung */
  retentionMonths: 12,
  /** höchstens so viele gleichzeitig offene Reservierungen je E-Mail-Adresse und je IP-Adresse */
  maxHolds: 2,
} as const;

export const LIMITS = { name: 100, email: 200, phone: 40, comment: 1000 } as const;
