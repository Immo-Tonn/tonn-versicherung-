/**
 * Übersetzbare Texte der Seite „Private Krankenversicherung“ (Hauptseite). Bilder, Icons, Links und Reihenfolge
 * stammen aus src/app/(de)/private-krankenversicherung/_components/content.ts (gleiche Indizes).
 */
import type { PkvTermsContent } from "@/app/(de)/private-krankenversicherung/_components/PkvTerms";

type Pair = [string, string];
type Task = { q: string; a: string; link: string };
type Card = { title: string; text: string };

export type PkvContent = {
  meta: { title: string; description: string; name: string; crumb: string; serviceName: string; serviceType: string };
  hero: { eyebrow: string; title: string; intro: string; expert: string; primary: string; secondary: string; imageAlt: string };
  trust: { ariaLabel: string; items: [Card, Card, Card] };
  targets: {
    eyebrow: string;
    title: string;
    text: string;
    cards: [Card & { alt: string; link: string }, Card & { alt: string; link: string }, Card & { alt: string; link: string }];
    /** Zeile unter den Karten: Frage (Text) + Link */
    existing: { question: string; link: string };
    cta: string;
    /** Platzhalter {title}; nur für Screenreader */
    srSuffix: string;
  };
  takeaways: { title: string; cards: [Card, Card, Card]; note: string };
  process: { eyebrow: string; title: string; steps: [Card, Card, Card, Card]; cta: string };
  risk: {
    eyebrow: string;
    title: Pair;
    text: string;
    cta: string;
    flowAria: string;
    flow: [string[], string[], string[], string[]];
    resultsLabel: string;
    results: [string, string, string, string];
  };
  compare: {
    eyebrow: string;
    title: string;
    imageAlt: string;
    caption: string;
    criterion: string;
    head: [string, string, string];
    headTitles: [string, string];
    rows: [[string, string, string], [string, string, string], [string, string, string], [string, string, string]];
    note: string;
    noteText: string;
    link: string;
  };
  about: { eyebrow: string; title: string; officeLabel: string; text: string; consult: string; tasks: [Task, Task, Task]; duesseldorf: { text: string; link: string }; insurers: { text: string; link: string }; cta: string; imageAlt: string };
  secondOpinion: { eyebrow: string; title: string; text: string; cta: string; imageAlt: string };
  faq: { eyebrow: string; title: string; items: { q: string; a: string; link?: string }[]; more: string };
  pay: { eyebrow: string; title: string };
  finalCta: { eyebrow: string; title: Pair; text: string; cta: string; checks: [string, string, string] };
  terms: PkvTermsContent;
};

/** Beschriftungen der Unterseiten (Brotkrumen, „Kurz beantwortet“, Quellen, Abschluss-CTA). */
export type SubLabels = {
  home: string;
  breadcrumbAria: string;
  section: string;
  answerLabel: string;
  sourcesTitle: string;
  ctaTitle: string;
  ctaText: string;
  ctaButton: string;
  /** frühe Textlink-Zeile unter „Kurz beantwortet“ */
  earlyCta: string;
  pkvCrumb: string;
  /** Hinweis an Quellenlinks, deren Zielseite deutsch ist */
  sourceLang: string;
};
