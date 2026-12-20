/** Inhalte der Seite „Private Krankenversicherung“ (seitenspezifisch). */
import { siteConfig } from "@/data/site";
import { kranken, ueTransparenz } from "@/i18n/content/ueber-transparenz";
import { contactHref } from "@/lib/contact/context";

/** Formular-Links der Hauptseite: Thema PKV, Angebotsregion Münster, Herkunft „pkv“ (Vertrag: src/lib/contact/context.ts). */
const toForm = (intent: "consultation" | "offer-review") => contactHref({ topic: "pkv", intent, city: "muenster", source: "pkv" });

export const hero = {
  eyebrow: "PKV-Beratung in Münster und deutschlandweit",
  title: "Private Krankenversicherung in Münster", // roter Punkt (Hero) ersetzt den Satzpunkt
  intro: "Gemeinsam klären wir, ob die PKV zu Ihrer Situation passt und welche Leistungen Ihnen wichtig sind. Persönlich mit Andreas Tonn – in Münster oder per Video.",
  // Nur bestätigte Angaben (Status § 34d GewO; „seit 1991 in der Versicherungsbranche“ steht so auf „Über uns“). Die früheren Zahlen „über 25 Jahre PKV“ und „mehr als 1.600 PKV-Kunden“
  // waren nicht belegt (TODO(FAKT)) und stehen hier nicht mehr; vom Inhaber bestätigen lassen, bevor sie wieder erscheinen.
  expert: "Andreas Tonn · Versicherungsvertreter (Mehrfachagent) nach § 34d GewO · seit 1991 in der Versicherungsbranche",
  primary: { label: "PKV-Erstgespräch anfragen", href: toForm("consultation") },
  secondary: { label: "PKV-Angebot prüfen lassen", href: toForm("offer-review") },
  image: "/images/pkv/andreas-hero.webp",
  imageAlt: "Andreas Tonn im Beratungsgespräch",
};

/** Nutzen des Erstgesprächs (vor dem Ablauf der Beratung). */
export const takeaways = {
  title: "Was Sie aus dem Erstgespräch mitnehmen",
  cards: [
    { title: "Ihre Ausgangslage einordnen", text: "Wir besprechen Ihre berufliche und familiäre Situation sowie Ihre Fragen zur privaten Krankenversicherung." },
    { title: "Die nächsten Schritte kennen", text: "Sie erfahren, welche Angaben und Unterlagen für eine weitere Prüfung wichtig sind." },
    { title: "Eine Grundlage für Ihre Entscheidung", text: "Wir klären, welche Fragen Sie vor einem möglichen Wechsel oder einem Tarifvergleich beantworten sollten." },
  ],
  note: "Verglichen werden die Tarife der Versicherer, mit denen wir zusammenarbeiten.",
};

export const trust = [
  { icon: "shield" as const, title: "Persönliche Beratung", text: "ohne Verpflichtung" },
  { icon: "document" as const, title: "Anonyme Risikovoranfrage", text: "bei mehreren Versicherern" },
  { icon: "user" as const, title: "Persönliche Betreuung", text: "in Münster und deutschlandweit" },
];

export const targets = {
  eyebrow: "Unterschiedliche Lebenswege, individuelle Lösungen",
  title: "Für wen kommt die PKV in Frage?",
  text: "Die private Krankenversicherung kommt vor allem für Angestellte oberhalb der Jahresarbeitsentgeltgrenze, für Selbstständige und für Beamte in Frage. Ob sie zu Ihrer Situation und Ihren Zukunftsplänen passt, klären wir gemeinsam.",
  cards: [
    { title: "Angestellte", link: "PKV für Angestellte", href: "/private-krankenversicherung/angestellte", text: "bei einem Einkommen über der Versicherungspflichtgrenze.", more: "Für Angestellte kann die private Krankenversicherung ab Überschreiten der Versicherungspflichtgrenze eine Alternative zur gesetzlichen Krankenversicherung sein. Entscheidend sind dabei nicht nur der Beitrag, sondern auch Leistungen, Tarifgestaltung und die persönliche Lebensplanung.", image: "/images/pkv/pkv-angestellte.webp", alt: "Hände einer Angestellten am Laptop im Büro" },
    { title: "Selbstständige", link: "PKV für Selbstständige", href: "/private-krankenversicherung/selbststaendige", text: "Mehr Flexibilität und individueller Schutz.", more: "Selbstständige und Freiberufler können ihren Krankenversicherungsschutz individuell gestalten. Gemeinsam vergleichen wir Tarife und Leistungen unserer Versicherungspartner und achten darauf, dass die Absicherung auch langfristig zu Ihrer beruflichen und privaten Situation passt.", image: "/images/pkv/pkv-selbststaendige.webp", alt: "Arbeitsplatz mit Laptop, Notizbuch und Blick über die Stadt" },
    { title: "Beamte", link: "PKV für Beamte", href: "/private-krankenversicherung/beamte", text: "PKV in Kombination mit Beihilfe.", more: "Für Beamte und Beamtenanwärter kann die private Krankenversicherung in Verbindung mit der Beihilfe eine passende Lösung sein. Dabei berücksichtigen wir Beihilfeanspruch, gewünschte Leistungen und die persönliche Situation.", image: "/images/pkv/pkv-beamte.webp", alt: "Rathaus-Fassade im Sonnenlicht" },
  ],
  existing: { question: "Bereits privat versichert?", link: "Tarifwechsel in der PKV", href: "/wissen/tarifwechsel-pkv" },
  cta: "Mehr erfahren",
  ctaClose: "Weniger anzeigen",
};

export const process = {
  eyebrow: "Erst prüfen. Dann entscheiden",
  title: "Wie läuft die Beratung ab?",
  steps: [
    { icon: "chat" as const, title: "Kurzes Gespräch", text: "Telefonisch, per Video oder persönlich klären wir Ihre Situation und Ziele." },
    { icon: "document" as const, title: "Anonyme Risikovoranfrage", text: "Mit Ihrer Zustimmung fragen wir bei mehreren Versicherern an." },
    { icon: "chart" as const, title: "Ergebnisse vergleichen", text: "Wir vergleichen Tarife und Leistungen passend zu Ihrer Situation. Verglichen werden die Tarife der Versicherer, mit denen wir zusammenarbeiten." },
    { icon: "check" as const, title: "Gemeinsam entscheiden", text: "In Ruhe und ohne Druck." },
  ],
  cta: { label: "Erstgespräch vereinbaren", href: toForm("consultation") },
};

export const risk = {
  id: "risikovoranfrage",
  eyebrow: "Gesundheitliche Vorgeschichte?",
  title: ["Das muss kein", "Ausschlusskriterium sein"],
  text: "Wir führen eine anonyme Risikovoranfrage bei passenden Versicherern durch – noch bevor ein offizieller Antrag gestellt wird. So erfahren Sie, wie Ihre Angaben voraussichtlich eingeschätzt werden, ohne dass dies bereits als Antrag gewertet wird.",
  cta: { label: "Mehr zur Risikovoranfrage", href: "/wissen/anonyme-risikovoranfrage" },
  flow: [
    { icon: "document" as const, lines: ["Ihre", "Angaben"] },
    { icon: "search" as const, lines: ["Anonyme", "Prüfung"] },
    { icon: "building" as const, lines: ["Mehrere", "Versicherer"] },
    { icon: "heart" as const, lines: ["Ergebnis"] },
  ],
  resultsLabel: "Mögliche Ergebnisse:",
  results: ["Normalannahme", "Risikozuschlag", "Leistungsausschluss", "Ablehnung"],
};

export const compare = {
  eyebrow: "PKV oder GKV?",
  title: "Was Sie vor dem Wechsel bedenken sollten",
  image: "/images/pkv/pkv-gkv-lake.webp",
  imageAlt: "Frau sitzt auf einem Steg und blickt über einen See im Abendlicht",
  head: ["", "GKV", "PKV"],
  rows: [
    ["Beitrag", "einkommensabhängig", "nach Tarif / Risiko"],
    ["Leistungen", "gesetzlich geregelt", "vertraglich vereinbar"],
    ["Familie", "Familienversicherung möglich", "jede Person eigener Vertrag"],
    ["Flexibilität", "einheitlicher Rahmen", "individuell konfigurierbar"],
  ],
  note: "PKV ist nicht automatisch besser.",
  noteText: "Entscheidend ist, welches System zu Ihrer Lebenssituation passt.",
  link: { label: "Mehr zu PKV und GKV im Ratgeber", href: "/wissen/pkv-oder-gkv" },
};

export const about = {
  eyebrow: "Ihr Ansprechpartner",
  title: "Ihre PKV-Beratung in Münster: im Büro oder per Video",
  text: "Ich bin Andreas Tonn, Versicherungsvertreter (Mehrfachagent) nach § 34d GewO mit Schwerpunkt auf private Krankenversicherung. Mein Ziel ist es, Ihnen verständlich, ehrlich und transparent eine passende Lösung für Ihre Situation zu finden.",
  consult: "Das Erstgespräch findet telefonisch, online oder persönlich im Büro oder an einem Ort Ihrer Wahl statt. Die Beratung erfolgt auf Deutsch, Englisch und Russisch.",
  office: `Unser Versicherungsbüro: ${siteConfig.contact.address.street}, ${siteConfig.contact.address.zip} ${siteConfig.contact.address.city}.`,
  /** Drei typische Anliegen mit dem jeweils nächsten Schritt (Formular mit Kontext bzw. Ratgeber-Beitrag) */
  tasks: [
    { q: "Sie überlegen, aus der GKV in die PKV zu wechseln?", a: "Im PKV-Erstgespräch ordnen wir Ihre Ausgangslage ein und klären die nächsten Schritte.", link: { label: "PKV-Erstgespräch anfragen", href: toForm("consultation") } },
    { q: "Sie haben bereits ein PKV-Angebot?", a: "Wir sehen uns Angebot, Leistungen, Selbstbeteiligung und wichtige Vertragsdetails gemeinsam mit Ihnen an.", link: { label: "PKV-Angebot prüfen lassen", href: toForm("offer-review") } },
    { q: "Sie sind bereits privat versichert?", a: "Welche Möglichkeiten es im bestehenden Vertrag gibt, erklärt unser Beitrag zum Tarifwechsel.", link: { label: "Tarifwechsel in der PKV", href: "/wissen/tarifwechsel-pkv" } },
  ],
  duesseldorf: { text: "Sie wohnen in Düsseldorf?", link: "PKV-Beratung für Düsseldorf", href: "/private-krankenversicherung/duesseldorf" },
  // Anzahl aus den vorhandenen Daten (Partner-Versicherer auf „Über uns“), nicht ein zweites Mal von Hand pflegen
  insurers: { text: `Andreas Tonn arbeitet in der Krankenversicherung mit ${kranken.length} Versicherern zusammen (Stand: November 2026, die Zusammenarbeit kann sich ändern).`, link: "Alle Partner-Versicherer ansehen", href: "/ueber-uns#ue-partners" },
  cta: { label: "Mehr über Andreas Tonn", href: "/ueber-uns" },
  image: "/images/pkv/pkv-ansprechpartner.webp",
  imageAlt: "Beratungsgespräch am Tisch mit Unterlagen",
};

export const secondOpinion = {
  eyebrow: "Bereits ein Angebot?",
  title: "Holen Sie sich eine zweite Meinung",
  text: "Wir schauen uns Ihr PKV-Angebot, die Leistungen, Selbstbeteiligung und wichtige Vertragsdetails gemeinsam mit Ihnen an.",
  cta: { label: "Angebot prüfen lassen", href: toForm("offer-review") },
  image: "/images/home/beratung.webp",
  imageAlt: "Beratungstisch mit Blick auf die Münsteraner Altstadt",
};

/** Antworttexte bewusst vorsichtig formuliert – vor Livegang fachlich prüfen lassen. */
export const faq = {
  eyebrow: "Antworten auf die wichtigsten Fragen",
  title: "Häufige Fragen",
  items: [
    {
      q: "Ab wann kann ich als Angestellter in die PKV wechseln?",
      a: "Angestellte können in die private Krankenversicherung wechseln, wenn ihr regelmäßiges Jahreseinkommen die Jahresarbeitsentgeltgrenze übersteigt. Diese Grenze legt der Gesetzgeber jedes Jahr neu fest, deshalb nennen wir hier keine Summe. Die Voraussetzungen und die aktuellen Werte erläutern wir Ihnen gern im Gespräch.",
      link: { label: "PKV für Angestellte", href: "/private-krankenversicherung/angestellte" },
    },
    {
      q: "Wie viel kostet die PKV?",
      a: "Der Beitrag hängt vom Eintrittsalter, vom Gesundheitszustand bei Vertragsbeginn, vom gewählten Tarif und Leistungsumfang sowie von einem möglichen Selbstbehalt ab. Anders als in der gesetzlichen Krankenversicherung richtet er sich nicht nach dem Einkommen. Konkrete Preise nennen wir nicht pauschal; im Erstgespräch besprechen wir die Faktoren, die in Ihrem Fall eine Rolle spielen.",
    },
    {
      q: "Kann ich aus der PKV zurück in die GKV?",
      a: "Eine Rückkehr in die gesetzliche Krankenversicherung ist nur unter bestimmten Voraussetzungen möglich, zum Beispiel wenn eine neue Versicherungspflicht entsteht. Mit zunehmendem Alter sind die Möglichkeiten deutlich eingeschränkt. Deshalb sollte der Wechsel in die PKV gut überlegt sein. Welche Wege in Ihrem Fall bestehen, klären wir in der Beratung.",
    },
    {
      q: "Wie wird die Beratung vergütet?",
      a: "Für die Tätigkeit als Versicherungsvermittler erhalten wir eine Provision vom jeweiligen Versicherungsunternehmen, die in der Versicherungsprämie enthalten ist. Darüber hinaus erhalten wir keine weiteren Zuwendungen. Wir beraten zu Tarifen der Versicherer, mit denen wir zusammenarbeiten. Die gesetzlich vorgeschriebenen Angaben dazu finden Sie in unserer Erstinformation.",
      link: { label: "Erstinformation", href: "/erstinformation" },
    },
    {
      q: "Wie läuft das Erstgespräch ab?",
      a: "Im Erstgespräch klären wir telefonisch, online oder persönlich Ihre Situation und Ihre Ziele und beantworten Ihre Fragen zur privaten Krankenversicherung. Auf Wunsch folgt eine anonyme Risikovoranfrage bei mehreren Versicherern, die nur mit Ihrer Zustimmung erfolgt. Danach entscheiden Sie in Ruhe und ohne Druck, wie es weitergeht.",
    },
    {
      q: "Beraten Sie auch online und in anderen Sprachen?",
      a: "Ja. Die Beratung ist telefonisch, per Video oder persönlich möglich, in Münster und deutschlandweit. Andreas Tonn berät auf Deutsch, Englisch und Russisch. Auch diese Website gibt es in den drei Sprachen; rechtlich verbindliche Texte wie Impressum, Datenschutz und Erstinformation stehen jedoch nur auf Deutsch zur Verfügung.",
    },
  ],

  more: { label: "Weitere Fragen im Ratgeber", href: "/wissen" },
};

/** Vergütung: Wortlaut und Link stammen aus den Daten von „Über uns“ (ueTransparenz), damit er nur an einer Stelle gepflegt wird. */
export const pay = {
  eyebrow: "Transparenz",
  title: "Wie wird die Beratung vergütet?",
  text: ueTransparenz.de.how.pay.text,
  erstinfo: { lead: ueTransparenz.de.how.status.erstinfo.text, label: ueTransparenz.de.how.status.erstinfo.label, href: "/erstinformation" },
};

export const terms = {
  title: "Begriffe kurz erklärt",
  items: [
    ["Normalannahme", "ohne individuellen Risikozuschlag oder Leistungsausschluss."],
    ["Risikozuschlag", "ein zusätzlicher Beitrag aufgrund eines erhöhten gesundheitlichen Risikos."],
    ["Leistungsausschluss", "Bestimmte Erkrankungen oder Behandlungen sind vom Versicherungsschutz ausgeschlossen."],
    ["Ablehnung", "Auf Grundlage der eingereichten Angaben wird keine Annahme zu den angefragten Bedingungen angeboten."],
  ] as [[string, string], [string, string], [string, string], [string, string]],
  refAria: "Erklärung zu „{term}“",
  backAria: "Zurück zu „{term}“",
};

export const finalCta = {
  eyebrow: "Jetzt beraten lassen",
  title: ["Noch unsicher, ob die PKV", "zu Ihnen passt?"],
  text: "Persönliches und unverbindliches Erstgespräch.",
  cta: { label: "Erstgespräch vereinbaren", href: toForm("consultation") },
  checks: [
    { icon: "shield" as const, label: "Unverbindlich" },
    { icon: "people" as const, label: "Persönlich" },
    { icon: "video" as const, label: "Auch per Video möglich" },
  ],
  image: "/images/home/hero-muenster.webp",
};
