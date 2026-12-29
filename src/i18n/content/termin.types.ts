/** Texte der Seite „Online-Termin“ (Deutsch, Englisch, Russisch). Bezeichnungen der Terminarten stehen in src/lib/termin/labels.ts. */
export type TerminContent = {
  meta: { title: string; description: string; name: string; crumb: string };
  hero: { eyebrow: string; title: string; text: string };
  /** Seitenlayout: Kurzsatz, kurze Ablaufpunkte, Titel des eingeklappten Blocks und der Buchungsbox */
  page: { intro: string; short: string[]; moreTitle: string; blockTitle: string };
  about: { title: string; items: string[]; status: string };
  types: { title: string; items: { title: string; text: string }[] };
  languages: { title: string; text: string };
  forWhom: { title: string; items: string[] };
  faq: { title: string; items: { q: string; a: string }[] };
  form: {
    title: string;
    lead: string;
    /** Begrüßung über den Karten (Fenster und Seite) */
    welcome: { title: string; p1: string; p2: string; sign: string; who: string; more: string; less: string };
    steps: { type: string; date: string; contact: string };
    /** Kurze Beschreibung unter den beiden Karten */
    typeText: { kurz: string; beratung: string };
    summary: { title: string; type: string; when: string; duration: string; empty: string };
    prevMonth: string;
    nextMonth: string;
    pickDay: string;
    timesFor: string; // "Uhrzeit am {day}"
    pickDayFirst: string;
    legend: string;
    tz: string;
    minutes: string; // "{n} Minuten"
    tzNote: string;
    loading: string;
    loadError: string;
    noSlots: string;
    day: string;
    time: string;
    name: string;
    email: string;
    phone: string;
    comment: string;
    commentPlaceholder: string;
    commentHint: string;
    privacyBefore: string;
    privacyLink: string;
    privacyAfter: string;
    submit: string;
    sending: string;
    required: string;
    note: string;
    errors: { required: string; email: string; phone: string; privacy: string; slot: string; taken: string; tooSoon: string; tooMany: string; rate: string; generic: string };
  };
  /** Seite hinter dem Bestätigungslink aus der E-Mail */
  confirm: Record<"pending" | "ok" | "already" | "expired" | "inactive" | "invalid" | "rate", { title: string; text: string }> & { button: string; again: string };
  /** Seite zur Absage durch den Kunden (Link aus der E-Mail) */
  cancel: Record<"open" | "ok" | "already" | "started" | "inactive" | "invalid" | "rate", { title: string; text: string }> & { button: string; again: string; name: string };
  danke: { title: string; eyebrow: string; heading: string; lead: string; next: string; home: string; sentTo: string; close: string };
};
