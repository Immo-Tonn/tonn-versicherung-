/** Inhalte der Seite „Private Krankenversicherung“ (seitenspezifisch). */
import { kranken } from "@/i18n/content/ueber-transparenz";

export const hero = {
  eyebrow: "PKV-Beratung in Münster und deutschlandweit",
  title: "Private Krankenversicherung in Münster: Beratung vom Versicherungsbüro Tonn", // roter Punkt (Hero) ersetzt den Satzpunkt
  // TODO(FAKT): "seit über 25 Jahren zur PKV" und "mehr als 1.600 PKV-Kundinnen und -Kunden" stammen aus der Vorgabe; auf der Website steht nur
  // "seit 1991 in der Versicherungsbranche" und "über 1.600 Kundinnen und Kunden" (nicht PKV-spezifisch). Vom Inhaber bestätigen lassen.
  intro:
    "Andreas Tonn ist Versicherungsvertreter (Mehrfachagent) nach § 34d GewO und berät seit über 25 Jahren zur privaten Krankenversicherung, bisher mehr als 1.600 PKV-Kundinnen und -Kunden. Er arbeitet mit mehreren Versicherern zusammen und erklärt, wann ein Wechsel aus der gesetzlichen Krankenversicherung sinnvoll ist – und wann nicht.",
  primary: { label: "Erstgespräch vereinbaren", href: "/kontakt" },
  secondary: { label: "Termin anfragen", href: "/kontakt#formular" },
  image: "/images/pkv/andreas-hero.webp",
  imageAlt: "Andreas Tonn im Beratungsgespräch",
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
  cta: { label: "Erstgespräch vereinbaren", href: "/kontakt" },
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
  title: "Beratung in Münster, online und in mehreren Sprachen",
  text: "Ich bin Andreas Tonn, Versicherungsvertreter (Mehrfachagent) nach § 34d GewO mit Schwerpunkt auf private Krankenversicherung. Mein Ziel ist es, Ihnen verständlich, ehrlich und transparent eine passende Lösung für Ihre Situation zu finden.",
  consult: "Das Erstgespräch findet telefonisch, online oder persönlich im Büro oder an einem Ort Ihrer Wahl statt. Die Beratung erfolgt auf Deutsch, Englisch und Russisch.",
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
  cta: { label: "Angebot prüfen lassen", href: "/kontakt" },
  image: "/images/home/beratung.webp",
  imageAlt: "Beratungstisch mit Blick auf die Münsteraner Altstadt",
};

/** Antworttexte bewusst vorsichtig formuliert – vor Livegang fachlich prüfen lassen. */
export const faq = {
  eyebrow: "Häufige Fragen",
  title: ["Antworten auf", "die wichtigsten Fragen"],
  items: [
    {
      q: "Ab welchem Einkommen kann ich in die PKV wechseln?",
      a: "Angestellte können in die PKV wechseln, wenn ihr regelmäßiges Jahreseinkommen die Versicherungspflichtgrenze übersteigt. Diese Grenze wird jährlich angepasst. Für Selbstständige und Beamte gelten andere Voraussetzungen. Wie das in Ihrem Fall aussieht, klären wir gern im Erstgespräch.",
    },
    {
      q: "Was kostet eine private Krankenversicherung?",
      a: "Der Beitrag hängt unter anderem von Alter, Gesundheitszustand beim Eintritt, gewähltem Tarif, Leistungsumfang und einer möglichen Selbstbeteiligung ab. Eine pauschale Zahl wäre unseriös – im Erstgespräch erhalten Sie eine individuelle Einschätzung.",
    },
    {
      q: "Was passiert mit meinem Beitrag im Alter?",
      a: "Beiträge in der PKV können sich im Laufe der Zeit verändern, zum Beispiel durch steigende Gesundheitskosten. In die Beitragsberechnung fließen Alterungsrückstellungen ein, die genau dafür aufgebaut werden. Wir besprechen mit Ihnen, worauf Sie bei der Tarifwahl achten sollten.",
    },
    {
      q: "Was ist eine anonyme Risikovoranfrage?",
      a: "Bei der anonymen Risikovoranfrage werden Ihre gesundheitlichen Angaben ohne Namen bei mehreren Versicherern eingereicht – noch bevor ein Antrag gestellt wird. So sehen Sie, wie die Versicherer Ihr Risiko voraussichtlich einschätzen.",
    },
  ],

  more: { label: "Weitere Fragen im Ratgeber", href: "/wissen" },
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
  cta: { label: "Erstgespräch vereinbaren", href: "/kontakt" },
  checks: [
    { icon: "shield" as const, label: "Unverbindlich" },
    { icon: "people" as const, label: "Persönlich" },
    { icon: "video" as const, label: "Auch per Video möglich" },
  ],
  image: "/images/home/hero-muenster.webp",
};
