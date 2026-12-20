import { contactHref, type Intent } from "@/lib/contact/context";
import { faq as pkvFaq, hero as pkvHero } from "../_components/content";

/** Inhalte der deutschen Seite „PKV für Düsseldorf“. Keine Filiale, keine Düsseldorfer Kundenbeispiele, keine Sondertarife: Es geht um die Beratung aus der Ferne. */
export const PATH = "/private-krankenversicherung/duesseldorf";

const toForm = (intent: Intent) => contactHref({ topic: "pkv", intent, city: "duesseldorf", source: "pkv-duesseldorf" });
const toAudience = (audience: "beamte" | "angestellte" | "selbststaendige") =>
  contactHref({ topic: "pkv", audience, intent: "consultation", city: "duesseldorf", source: "pkv-duesseldorf" });

export const meta = {
  title: "PKV für Düsseldorf – persönliche Online-Beratung | TONN",
  description: "Private Krankenversicherung für Düsseldorf: persönliche Beratung durch Andreas Tonn per Video oder Telefon. Das Büro ist in Münster.",
  crumb: "Düsseldorf",
};

export const hero = {
  eyebrow: "Persönlich beraten – per Video oder Telefon",
  title: "Private Krankenversicherung für Düsseldorf",
  intro:
    "Sie wohnen in Düsseldorf und möchten klären, ob eine private Krankenversicherung zu Ihrer Situation passt? Andreas Tonn berät Sie persönlich per Video oder Telefon. Unser Versicherungsbüro befindet sich in Münster.",
  primary: { label: "PKV-Erstgespräch anfragen", href: toForm("consultation") },
  secondary: { label: "PKV-Angebot prüfen lassen", href: toForm("offer-review") },
  expert: pkvHero.expert,
  image: pkvHero.image,
  imageAlt: "Andreas Tonn in einem Beratungsgespräch",
};

export const question = {
  title: "Welche Frage möchten Sie klären?",
  items: [
    {
      q: "Sie überlegen, von der GKV in die PKV zu wechseln?",
      a: "Im Erstgespräch ordnen wir Ihre Ausgangslage ein und klären, welche Fragen vor einem Wechsel wichtig sind.",
      link: { label: "PKV-Erstgespräch anfragen", href: toForm("consultation") },
    },
    {
      q: "Sie haben bereits ein Angebot für eine PKV?",
      a: "Wir sehen uns das Angebot gemeinsam an: Leistungen, Selbstbeteiligung und wichtige Vertragsdetails.",
      link: { label: "PKV-Angebot prüfen lassen", href: toForm("offer-review") },
    },
    {
      q: "Sie sind bereits privat versichert?",
      a: "Unser Beitrag zum Tarifwechsel erklärt, welche Möglichkeiten es innerhalb des bestehenden Vertrags gibt.",
      link: { label: "Tarifwechsel in der PKV", href: "/wissen/tarifwechsel-pkv" },
    },
    { q: "Geht es Ihnen um mehr als die PKV?", a: "Auf unserer Seite für Düsseldorf finden Sie auch BU, Haftpflicht und Hausrat.", link: { label: "Versicherungsberatung für Düsseldorf", href: "/duesseldorf" } },
  ],
};

export const audiences = {
  title: "Für wen wir zur PKV beraten",
  text: "Die Beratung richtet sich an Menschen in unterschiedlichen beruflichen Situationen. Für jede Gruppe gibt es eine eigene Seite mit den wichtigsten Grundlagen.",
  items: [
    { title: "Angestellte", text: "Wenn das Einkommen über der Versicherungspflichtgrenze liegt, kann die PKV eine Alternative zur GKV sein.", link: { label: "PKV für Angestellte", href: "/private-krankenversicherung/angestellte" }, ask: toAudience("angestellte") },
    { title: "Selbstständige", text: "Selbstständige und Freiberufler gestalten ihren Krankenversicherungsschutz individuell.", link: { label: "PKV für Selbstständige", href: "/private-krankenversicherung/selbststaendige" }, ask: toAudience("selbststaendige") },
    { title: "Beamte", text: "Für Beamte und Beamtenanwärter spielt die Beihilfe eine zentrale Rolle.", link: { label: "PKV für Beamte", href: "/private-krankenversicherung/beamte" }, ask: toAudience("beamte") },
  ],
};

export const howItWorks = {
  title: "So funktioniert die Online-Beratung aus Düsseldorf",
  steps: [
    { title: "Anfrage stellen", text: "Sie schicken uns über das Formular Ihr Anliegen. Das Thema ist bereits vorausgewählt, Sie müssen nichts zusätzlich angeben." },
    { title: "Gespräch per Video oder Telefon", text: "Wir stimmen einen Termin mit Ihnen ab. Das Gespräch führt Andreas Tonn persönlich, eine Anreise nach Münster ist dafür nicht nötig." },
    { title: "Wie es danach weitergeht", text: "Im Gespräch klären wir die nächsten Schritte. Ob Sie weitere Unterlagen oder ein Angebot prüfen lassen möchten, entscheiden Sie." },
  ],
  note: "Verglichen werden die Tarife der Versicherer, mit denen wir zusammenarbeiten.",
};

export const contact = {
  title: "Ihr Ansprechpartner: Andreas Tonn",
  text: "Andreas Tonn ist Versicherungsvertreter (Mehrfachagent) nach § 34d GewO und seit 1991 in der Versicherungsbranche. Die Beratung ist auf Deutsch, Englisch und Russisch möglich. Der Sitz des Versicherungsbüros ist Münster.",
  link: { label: "Mehr über Andreas Tonn", href: "/ueber-uns" },
  image: "/images/pkv/pkv-ansprechpartner.webp",
  imageAlt: "Beratungsgespräch am Tisch mit Unterlagen",
};

export const prepare = {
  title: "Was Sie für das erste Gespräch bereithalten können",
  text: "Sie müssen nichts vollständig vorbereiten. Diese Punkte helfen, das Gespräch gezielt zu führen:",
  items: [
    "Ihre aktuelle Krankenversicherung, zum Beispiel Name der Kasse oder des Versicherers",
    "Ihre berufliche und familiäre Situation",
    "Ein vorhandenes Angebot, falls Sie schon eines haben",
    "Ihre Fragen, auch wenn sie noch nicht vollständig formuliert sind",
  ],
};

const remuneration = pkvFaq.items.find((i) => i.q.startsWith("Wie wird die Beratung vergütet"));
export const faq = {
  title: "Fragen zur Beratung aus Düsseldorf",
  items: [
    { q: "Muss ich für die Beratung nach Münster kommen?", a: "Nein. Das Gespräch findet per Video oder Telefon statt. Das Versicherungsbüro befindet sich in Münster, für die Beratung aus Düsseldorf ist eine Anreise nicht erforderlich." },
    { q: "Kann ich ein bereits vorliegendes Angebot besprechen?", a: "Ja. Wählen Sie im Formular „PKV-Angebot prüfen lassen“. Wir sehen uns Leistungen, Selbstbeteiligung und Vertragsdetails gemeinsam mit Ihnen an." },
    { q: "Wie wird der Termin abgestimmt?", a: "Nach Ihrer Anfrage melden wir uns bei Ihnen und stimmen Zeitpunkt und Form des Gesprächs, Video oder Telefon, mit Ihnen ab. Sie können im Formular angeben, ob Sie lieber per E-Mail oder per Rückruf antworten möchten." },
    { q: "In welchen Sprachen ist die Beratung möglich?", a: "Die Beratung ist auf Deutsch, Englisch und Russisch möglich." },
    { q: remuneration?.q ?? "Wie wird die Beratung vergütet?", a: remuneration?.a ?? "" },
  ],
};

export const finalCta = {
  title: "Erstgespräch für Düsseldorf anfragen",
  text: "Schildern Sie uns kurz Ihr Anliegen. Wir melden uns und stimmen ein Gespräch per Video oder Telefon mit Ihnen ab.",
  cta: { label: "PKV-Erstgespräch anfragen", href: toForm("consultation") },
};

/** Sichtbarer Hinweis auf der Hauptseite (Abschnitt „Ihr Ansprechpartner“) verweist hierher. */
export const crumbs = [{ name: "Private Krankenversicherung", path: "/private-krankenversicherung" }, { name: meta.crumb, path: PATH }];
