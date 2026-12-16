import { about as homeAbout, finalCta as homeFinalCta, hero as homeHero, insurances as homeInsurances, location as homeLocation, processSection as homeProcess, reviews as homeReviews, situations as homeSituations } from "@/data/home";
import { BOOKING_HREF } from "@/data/booking";
import type { HeroSlide } from "@/data/hero-slides";
import type { TrustItem } from "@/components/home/TrustBar/TrustBar";

/**
 * Inhalte der deutschen Seite „Versicherungsberatung für Düsseldorf“. Aufbau und Blöcke wie die Startseite, alle Texte eigens für diese Seite.
 * Keine Filiale und keine Düsseldorfer Anschrift: Das Büro ist in Münster, mit Düsseldorf wird per Video und Telefon gesprochen.
 * Keine Zahlen, Rankings oder Preisversprechen zu Düsseldorf. Nicht verwenden: „Makler“, „unabhängig“, „frei“, „kostenlos“;
 * „Vergleich“ nur mit dem Satz „Verglichen werden die Tarife der Versicherer, mit denen wir zusammenarbeiten.“ (steht im Ablauf).
 */
export const PATH = "/duesseldorf";
export const PKV_PATH = "/private-krankenversicherung/duesseldorf";
export const REVIEW_MONTH = "2026-12"; // „Fachlich geprüft von Andreas Tonn · Stand: Dezember 2026“

export const meta = {
  title: "Versicherungsberatung Düsseldorf – online aus Münster | TONN",
  description: "Versicherung Düsseldorf: persönliche Beratung von Andreas Tonn per Video und Telefon, Erstgespräch aus Münster, ohne Anfahrt. PKV, BU, Haftpflicht, Hausrat.",
  name: "Versicherungsberatung für Düsseldorf",
  crumb: "Düsseldorf",
};

export const hero: typeof homeHero = {
  ...homeHero,
  eyebrow: "Beratung für Düsseldorf – aus Münster, per Video",
  title: "Versicherungsberatung für Düsseldorf",
  subtitle: ["Persönlich beraten.", "Ohne Anfahrt,", "mit klarem Ablauf."],
  text: "Andreas Tonn berät Menschen in Düsseldorf per Video und Telefon. Das Büro ist in Münster, das Erstgespräch führen wir von dort aus. Sie müssen nicht anreisen. Themen sind private Krankenversicherung, Berufsunfähigkeit, Haftpflicht und Hausrat.",
  primaryCta: { label: "Erstgespräch vereinbaren", href: BOOKING_HREF },
  secondaryCta: { label: "So läuft die Beratung ab", href: "#ablauf" },
};

/** Der Bewertungs-Eintrag erscheint nur mit echten Google-Daten (hideWithoutData); sonst steht an seiner Stelle der letzte Eintrag (fallback). */
export const trust: TrustItem[] = [
  { icon: "people", isRating: true, hideWithoutData: true, lines: ["Rückmeldungen von", "Kundinnen und Kunden"] },
  { icon: "laptop", title: "Beratung per Video", lines: ["Aus Münster,", "ohne Anfahrt"] },
  { icon: "document", title: "Anonyme Risikovoranfrage", lines: ["Bei PKV und BU vor", "dem Antrag möglich"] },
  { icon: "diamond", title: "Digital unterschreiben", lines: ["Je nach Gesellschaft", "und Produkt"] },
  { icon: "user", title: "Persönlicher Ansprechpartner", lines: ["Andreas Tonn begleitet", "Sie auch danach"], fallback: true },
];

/** Hero-Bilder der Seite: KI-generierte Illustrationen, keine Fotografien (Originale: design-source/hero-duesseldorf, erzeugt mit scripts/prepare-duesseldorf-hero.mjs). Beschriftungen sagen das offen und nennen nur den Bildinhalt. */
export const heroLabels = {
  region: "Illustrationen zu Düsseldorf",
  goTo: "Bild {n} von {total} anzeigen",
  slide: "Bild {n} von {total}",
  prev: "Vorheriges Bild",
  next: "Nächstes Bild",
};
export const heroCredit = "Bildmotive: KI-generierte Illustrationen";
export const heroSlides: HeroSlide[] = [
  {
    id: "rheinturm",
    desktop: "/images/duesseldorf/rheinturm-wide.webp",
    mobile: "/images/duesseldorf/rheinturm-mobile.webp",
    desktopPos: "60% 50%",
    alt: { de: "KI-Illustration: Rheinufer in Düsseldorf mit Rheinturm und Brücke in der Abenddämmerung", en: "AI illustration: Rhine bank in Düsseldorf with the Rheinturm tower and a bridge at dusk", ru: "ИИ-иллюстрация: Берег Рейна в Дюссельдорфе с телебашней Райнтурм и мостом в сумерках" },
  },
  {
    id: "koenigsallee",
    desktop: "/images/duesseldorf/koenigsallee-wide.webp",
    mobile: "/images/duesseldorf/koenigsallee-mobile.webp",
    desktopPos: "50% 50%",
    alt: { de: "KI-Illustration: Königsallee in Düsseldorf: Allee mit Bäumen, Brücke und Wasserlauf", en: "AI illustration: Königsallee in Düsseldorf: tree-lined avenue with a bridge and canal", ru: "ИИ-иллюстрация: Кёнигсаллее в Дюссельдорфе: аллея с деревьями, мост и канал" },
  },
  {
    id: "medienhafen",
    desktop: "/images/duesseldorf/medienhafen-wide.webp",
    mobile: "/images/duesseldorf/medienhafen-mobile.webp",
    desktopPos: "60% 50%",
    alt: { de: "KI-Illustration: Medienhafen Düsseldorf mit modernen Gebäuden am Wasser im Abendlicht", en: "AI illustration: Medienhafen in Düsseldorf with modern buildings by the water in the evening light", ru: "ИИ-иллюстрация: Медиенхафен в Дюссельдорфе: современные здания у воды в вечернем свете" },
  },
];

export const situations: typeof homeSituations = {
  eyebrow: "Für Menschen in Düsseldorf",
  title: "Wie sieht Ihre Situation aus?",
  text: "Wählen Sie die Lebenslage, die am besten zu Ihnen passt. Auf den Seiten finden Sie die wichtigsten Grundlagen. Ihre persönliche Situation klären wir im Gespräch.",
  cards: [
    { title: "Angestellt", text: "Krankenversicherung im Berufsleben", image: "/images/home/angestellte.webp", href: "/private-krankenversicherung/angestellte" },
    { title: "Selbstständig", text: "Absicherung für Ihr eigenes Business", image: "/images/home/selbststaendige.webp", href: "/private-krankenversicherung/selbststaendige" },
    { title: "Im öffentlichen Dienst", text: "Beihilfe und PKV zusammen betrachten", image: "/images/home/beamte.webp", href: "/private-krankenversicherung/beamte" },
    { title: "Schon versichert", text: "Bestehende Verträge besprechen", image: "/images/home/privat-versichert.webp", href: "/wissen/tarifwechsel-pkv" },
  ],
};

export const process: typeof homeProcess = {
  eyebrow: "So läuft es ab",
  title: ["Von der Anfrage", "bis zur Unterschrift."],
  text: "Für Menschen in Düsseldorf läuft alles aus der Ferne: Sie schildern Ihr Anliegen, wir sprechen per Video oder Telefon, und Anträge lassen sich je nach Gesellschaft digital unterschreiben. Verglichen werden die Tarife der Versicherer, mit denen wir zusammenarbeiten.",
  cta: { label: "Krankenversicherung im Detail", href: PKV_PATH },
  steps: [
    { icon: "document", title: "Anfrage", text: "Sie schildern uns über das Formular kurz, worum es geht." },
    { icon: "laptop", title: "Gespräch", text: "Wir sprechen per Video oder Telefon. Das Erstgespräch führt Andreas Tonn persönlich." },
    { icon: "chart", title: "Angebote", text: "Wir stellen Ihnen passende Angebote der Versicherer vor, mit denen wir zusammenarbeiten." },
    { icon: "check", title: "Unterschrift", text: "Wenn Sie sich entscheiden, kann der Antrag je nach Gesellschaft digital unterschrieben werden." },
  ],
};

export const about: typeof homeAbout = {
  ...homeAbout,
  eyebrow: "Ihr Ansprechpartner",
  title: ["Beratung aus Münster,", "für Düsseldorf."],
  experience: "Andreas Tonn ist seit 1991 in der Versicherungsbranche tätig.",
  text: "Andreas Tonn ist Versicherungsvertreter (Mehrfachagent) nach § 34d GewO. Er berät Sie persönlich auf Deutsch, Englisch und Russisch und bleibt auch nach dem Vertragsabschluss Ihr Ansprechpartner. Das Büro liegt in Münster, Gespräche mit Menschen aus Düsseldorf finden per Video oder Telefon statt.",
  cta: { label: "Mehr über Andreas Tonn", href: "/ueber-uns" },
  imageAlt: "Andreas Tonn, Versicherungsvertreter in Münster",
  featuresTitle: "Was Sie erwarten können",
  features: [
    { icon: "shield", title: "Mehrere Versicherer", text: "Als Mehrfachagent arbeiten wir mit mehreren Versicherungsgesellschaften zusammen." },
    { icon: "document", title: "Verständlich erklärt", text: "Wir erklären Leistungen, Beiträge und Einschränkungen in einfachen Worten und nehmen uns Zeit für Ihre Fragen." },
    { icon: "check", title: "Vergütung offen benannt", text: "Für die Vermittlung erhalten wir eine Provision vom jeweiligen Versicherer. Sie ist in der Versicherungsprämie enthalten." },
    { icon: "user", title: "Auch danach erreichbar", text: "Bei Fragen, Änderungen oder im Schadenfall sind wir weiter für Sie da, per Telefon, E-Mail oder Video." },
  ],
};

export const insurances: typeof homeInsurances = {
  eyebrow: "Unsere Themen",
  title: ["Absicherung für", "Ihren Alltag."],
  text: "Schwerpunkt ist die private Krankenversicherung. Dazu besprechen wir mit Ihnen die Absicherung Ihrer Arbeitskraft sowie Haftpflicht und Hausrat.",
  cta: { label: "Alle Versicherungen", href: "/versicherungen" },
  cards: [
    { title: "Private Krankenversicherung", text: "Die Beratung für Düsseldorf im Detail.", image: "/images/pkv/andreas-hero.webp", imageAlt: "Andreas Tonn im Beratungsgespräch", imagePosition: "62% 25%", href: PKV_PATH },
    { title: "Berufsunfähigkeits­versicherung", text: "Ihre Arbeitskraft absichern.", image: "/images/home/bu.webp", imageAlt: "Menschen entspannen am Aasee im Abendlicht", imagePosition: "70% center", href: "/berufsunfaehigkeitsversicherung" },
    { title: "Haftpflicht und Hausrat", text: "Schutz für den privaten Alltag.", image: "/images/home/weitere-versicherungen.webp", imageAlt: "Helles Wohnzimmer mit Sofa im Sonnenlicht", imagePosition: "center", href: "/versicherungen" },
  ],
};

export const reviews: typeof homeReviews = {
  eyebrow: "Bewertungen",
  title: "Rückmeldungen auf Google.",
  linkLabel: "Bewertungen bei Google lesen",
};

export const faq = {
  title: "Fragen zur Beratung für Düsseldorf",
  items: [
    {
      q: "Wie läuft die Beratung aus Münster für Düsseldorf ab?",
      a: "Sie schildern uns Ihr Anliegen über das Formular. Wir melden uns und stimmen ein Gespräch per Video oder Telefon mit Ihnen ab. Das Erstgespräch führt Andreas Tonn persönlich von Münster aus, eine Anreise ist nicht nötig.",
    },
    {
      q: "Was brauche ich für das Erstgespräch?",
      a: "Sie müssen nichts vollständig vorbereiten. Nützlich sind ein Überblick über Ihre bestehenden Versicherungen, Ihre berufliche und familiäre Situation und Ihre Fragen. Wenn Sie schon ein Angebot haben, halten Sie es bereit.",
    },
    {
      q: "Kann ich auch persönlich in Münster beraten werden?",
      a: "Ja, persönliche Termine finden in Münster nach Vereinbarung statt. Für Gespräche aus der Ferne ist keine Anreise nötig.",
    },
    {
      q: "Wie funktioniert die digitale Unterschrift?",
      a: "Wenn Sie sich für einen Vertrag entscheiden, kann der Antrag je nach Versicherungsgesellschaft und Produkt digital unterschrieben werden. Ob und wie das bei Ihrem Antrag geht, klären wir vorher mit Ihnen.",
    },
  ],
};

export const location: typeof homeLocation = {
  ...homeLocation,
  eyebrow: "Standort",
  title: ["Büro in Münster.", "Beratung online für Düsseldorf."],
  text: "Persönliche Termine finden in Münster statt. Mit Düsseldorf sprechen wir per Video oder Telefon, dafür müssen Sie nicht anreisen. Sie erreichen uns unter 0174 3454419.",
  note: "Persönliche Termine in Münster nach Vereinbarung",
  cta: { ...homeLocation.cta, label: "Route zum Büro in Google Maps öffnen" },
};

export const finalCta: typeof homeFinalCta = {
  eyebrow: "Jetzt anfragen",
  title: ["Erstgespräch für", "Düsseldorf vereinbaren."],
  text: "Schildern Sie uns kurz Ihr Anliegen. Wir melden uns und stimmen Video oder Telefon mit Ihnen ab.",
  cta: { label: "Erstgespräch vereinbaren", href: BOOKING_HREF },
  checks: ["Ohne Anfahrt", "Per Video oder Telefon", "Unverbindlich"],
};

export const crumbs = [{ name: meta.crumb, path: PATH }];
