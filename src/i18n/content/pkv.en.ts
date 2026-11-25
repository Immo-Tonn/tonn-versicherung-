import type { PkvContent, SubLabels } from "./pkv.types";
import { kranken } from "./ueber-transparenz";

/** ENTWURF – nicht fachlich geprüft, nicht veröffentlicht. Quelle der Aussagen: deutsche Seite. */
export const pkvEn: PkvContent = {
  meta: {
    title: "Private health insurance Münster – advice | Tonn",
    description:
      "PKV advice in Münster: insurance agent (Mehrfachagent) Andreas Tonn explains switching, premiums and alternatives. Arrange an initial consultation.",
    name: "Private health insurance",
    crumb: "Private health insurance",
    serviceName: "Advice on private health insurance",
    serviceType: "Insurance advice and insurance intermediation: private health insurance",
  },
  hero: {
    eyebrow: "PKV advice in Münster and throughout Germany",
    title: "Private health insurance in Münster: advice from the Tonn insurance office",
    intro:
      "Andreas Tonn is an insurance agent (Versicherungsvertreter, Mehrfachagent) under § 34d GewO and has advised on private health insurance for more than 25 years, so far more than 1,600 PKV clients. He works with several insurers and explains when a switch from statutory health insurance makes sense – and when it does not.",
    primary: "Arrange an initial consultation",
    secondary: "Request an appointment",
    imageAlt: "Andreas Tonn in a consultation",
  },
  trust: {
    ariaLabel: "Your benefits",
    items: [
      { title: "Personal advice", text: "without obligation" },
      { title: "Anonymous preliminary risk assessment", text: "with several insurers" },
      { title: "Personal support", text: "in Münster and across Germany" },
    ],
  },
  targets: {
    eyebrow: "Different paths in life, individual solutions",
    title: "Who is private health insurance an option for?",
    text: "Private health insurance is mainly an option for employees above the annual income threshold (Jahresarbeitsentgeltgrenze), for self-employed people and for civil servants. Together we clarify whether it fits your situation and your plans for the future.",
    cards: [
      { title: "Employees", link: "PKV for employees", text: "with an income above the compulsory insurance threshold.", alt: "An employee's hands on a laptop in the office" },
      { title: "Self-employed", link: "PKV for self-employed people", text: "More flexibility and individual cover.", alt: "Workspace with a laptop, notebook and a view over the city" },
      { title: "Civil servants (Beamte)", link: "PKV for civil servants (Beamte)", text: "PKV combined with government assistance with healthcare costs (Beihilfe).", alt: "Town hall façade in the sunlight" },
    ],
    existing: { question: "Already have private health insurance?", link: "Changing tariff in PKV" },
    cta: "Learn more",
    srSuffix: "",
  },
  process: {
    eyebrow: "Check first. Then decide",
    title: "How does the consultation work?",
    steps: [
      { title: "Short conversation", text: "By phone, video call or in person, we discuss your situation and goals." },
      { title: "Anonymous preliminary risk assessment", text: "With your consent, we make enquiries with several insurers." },
      { title: "Comparing results", text: "We compare tariffs and benefits based on your situation. The tariffs compared are those of the insurers we work with." },
      { title: "Deciding together", text: "Calmly and without pressure." },
    ],
    cta: "Arrange an initial consultation",
  },
  risk: {
    eyebrow: "Health history?",
    title: ["This does not have to be", "an exclusion criterion"],
    text: "We carry out an anonymous preliminary risk assessment with suitable insurers – before an official application is submitted. This way you find out how your information is likely to be assessed, without it already counting as an application.",
    cta: "About the risk assessment",
    flowAria: "Process of the anonymous preliminary risk assessment",
    flow: [["Your", "details"], ["Anonymous", "check"], ["Several", "insurers"], ["Result"]],
    resultsLabel: "Possible outcomes:",
    results: ["Standard acceptance", "Risk surcharge", "Benefit exclusion", "Rejection"],
  },
  compare: {
    eyebrow: "PKV or GKV?",
    title: "What to consider before switching",
    imageAlt: "A woman sits on a jetty and looks across a lake in the evening light",
    caption: "Differences between statutory (GKV) and private (PKV) health insurance",
    criterion: "Criterion",
    head: ["", "GKV", "PKV"],
    headTitles: ["Statutory health insurance (GKV)", "Private health insurance (PKV)"],
    rows: [
      ["Contribution", "depends on income", "by tariff / risk"],
      ["Benefits", "regulated by law", "agreed by contract"],
      ["Family", "family insurance possible", "each person has their own contract"],
      ["Flexibility", "uniform framework", "individually configurable"],
    ],
    note: "PKV is not automatically better.",
    noteText: "What matters is which system fits your life situation.",
    link: "More on PKV and GKV in our guide",
  },
  about: {
    eyebrow: "Your contact person",
    title: "Consultations in Münster, online and in several languages",
    consult: "The initial consultation takes place by phone, online or in person at the office or at a place of your choice. Advice is given in German, English and Russian.",
    insurers: {
      text: `Andreas Tonn works with ${kranken.length} insurers in health insurance (as of November 2026; the cooperation may change).`,
      link: "See all partner insurers",
    },
    text: "I am Andreas Tonn, an insurance agent (Mehrfachagent) under § 34d GewO, with a focus on private health insurance. My aim is to find a suitable solution for your situation in a way that is understandable, honest and transparent.",
    cta: "More about Andreas Tonn",
    imageAlt: "Consultation at a table with documents",
  },
  secondOpinion: {
    eyebrow: "Already have an offer?",
    title: "Get a second opinion",
    text: "Together with you, we look at your PKV offer, the benefits, the deductible and important contract details.",
    cta: "Have an offer reviewed",
    imageAlt: "Consultation table with a view of Münster's old town",
  },
  faq: {
    eyebrow: "Frequently asked questions",
    title: ["Answers to", "the most important questions"],
    items: [
      {
        q: "From what income can I switch to PKV?",
        a: "Employees can switch to PKV if their regular annual income exceeds the compulsory insurance threshold (Versicherungspflichtgrenze). This threshold is adjusted every year. Different requirements apply to self-employed people and civil servants. We will gladly clarify what this means in your case during the initial consultation.",
      },
      {
        q: "What does private health insurance cost?",
        a: "The contribution depends, among other things, on age, state of health at entry, the chosen tariff, the scope of benefits and a possible deductible. A flat figure would not be reputable – in the initial consultation you will receive an individual assessment.",
      },
      {
        q: "What happens to my contribution in old age?",
        a: "Contributions in PKV can change over time, for example because of rising healthcare costs. The contribution calculation includes ageing reserves (Alterungsrückstellungen), which are built up for exactly this purpose. We will discuss with you what to look out for when choosing a tariff.",
      },
      {
        q: "What is an anonymous preliminary risk assessment?",
        a: "In an anonymous preliminary risk assessment, your health information is submitted to several insurers without your name – before an application is made. This shows you how the insurers are likely to assess your risk.",
      },
    ],
    more: "More questions in our guide",
  },
  finalCta: {
    eyebrow: "Get advice now",
    title: ["Still unsure whether PKV", "is right for you?"],
    text: "Personal and non-binding initial consultation.",
    cta: "Arrange an initial consultation",
    checks: ["Non-binding", "Personal", "Also possible by video"],
  },
  terms: {
    title: "Terms explained",
    items: [
      ["Standard acceptance", "no individual risk surcharge or coverage exclusion."],
      ["Risk surcharge", "an additional premium due to an increased health risk."],
      ["Benefit exclusion", "certain conditions or treatments are excluded from cover."],
      ["Rejection", "based on the information submitted, acceptance on the requested terms is not offered."],
    ],
    refAria: "Explanation of “{term}”",
    backAria: "Back to “{term}”",
  },
};

export const subLabelsEn: SubLabels = {
  home: "Home",
  breadcrumbAria: "Breadcrumbs",
  section: "Private health insurance",
  answerLabel: "In short",
  sourcesTitle: "Sources",
  ctaTitle: "How does private health insurance fit your situation?",
  ctaText: "We discuss your situation personally and compare suitable tariffs from our insurance partners together.",
  ctaButton: "Arrange an initial consultation",
  earlyCta: "Request a consultation",
  pkvCrumb: "Private health insurance",
  sourceLang: "(in German)",
};
