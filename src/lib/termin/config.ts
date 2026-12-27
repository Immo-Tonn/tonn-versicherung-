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
 * Zeiten für die Online-Buchung, solange im internen Bereich nichts anderes gespeichert ist: Montag bis Freitag 9 Uhr bis 19:15 Uhr
 * (letzte Startzeit 19:00 Uhr für ein Kurzgespräch), Mittagspause 12–13 Uhr, Wochenende geschlossen. Änderbar unter /admin/einstellungen.
 */
export const DEFAULT_WINDOWS: Record<number, [string, string][]> = {
  1: [["09:00", "19:15"]],
  2: [["09:00", "19:15"]],
  3: [["09:00", "19:15"]],
  4: [["09:00", "19:15"]],
  5: [["09:00", "19:15"]],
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

/** Namen der gesperrten Feiertage für die Anzeige im internen Bereich (Tage ohne Eintrag gelten als "geschlossen"). */
export const HOLIDAY_NAMES: Record<string, { de: string; ru: string }> = {
  "2026-12-24": { de: "Heiligabend", ru: "Сочельник" },
  "2026-12-25": { de: "1. Weihnachtstag", ru: "Рождество (1-й день)" },
  "2026-12-26": { de: "2. Weihnachtstag", ru: "Рождество (2-й день)" },
  "2026-12-31": { de: "Silvester", ru: "Новый год (канун)" },
  "2027-01-01": { de: "Neujahr", ru: "Новый год" },
  "2027-03-26": { de: "Karfreitag", ru: "Страстная пятница" },
  "2027-03-29": { de: "Ostermontag", ru: "Пасхальный понедельник" },
  "2027-05-01": { de: "Tag der Arbeit", ru: "День труда" },
  "2027-05-06": { de: "Christi Himmelfahrt", ru: "Вознесение" },
  "2027-05-17": { de: "Pfingstmontag", ru: "Духов день (понедельник)" },
  "2027-05-27": { de: "Fronleichnam", ru: "Праздник Тела Христова" },
  "2027-10-03": { de: "Tag der Deutschen Einheit", ru: "День немецкого единства" },
  "2027-11-01": { de: "Allerheiligen", ru: "День всех святых" },
  "2027-12-24": { de: "Heiligabend", ru: "Сочельник" },
  "2027-12-25": { de: "1. Weihnachtstag", ru: "Рождество (1-й день)" },
  "2027-12-26": { de: "2. Weihnachtstag", ru: "Рождество (2-й день)" },
  "2027-12-31": { de: "Silvester", ru: "Новый год (канун)" },
};

/** So lange (Minuten) ist ein Zeitraum nach dem Absenden reserviert; in dieser Zeit muss der Kunde den Link in seiner E-Mail anklicken. */
export const HOLD_MINUTES = 120;
/** Die Reservierung endet spätestens so viele Minuten vor Beginn des Termins (sie hält nie bis zur Terminzeit). */
export const HOLD_BEFORE_START_MINUTES = 60;
/** Bleibt nach dieser Regel weniger als diese Zeit zum Bestätigen, wird gar keine Reservierung angelegt. */
export const MIN_HOLD_MINUTES = 15;

export const TERMIN_CONFIG = {
  /** Raster der angebotenen Startzeiten in Minuten */
  slotStepMinutes: 15,
  /** Pause vor und nach jedem Termin in Minuten */
  bufferMinutes: 15,
  /** frühestens in so vielen Stunden */
  minLeadHours: 24,
  /** höchstens so viele Tage im Voraus (4 Monate) */
  maxDaysAhead: 123,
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
