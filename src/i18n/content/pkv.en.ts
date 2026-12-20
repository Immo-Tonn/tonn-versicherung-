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
    title: "Private health insurance in Münster",
    intro:
      "Together we clarify whether PKV suits your situation and which benefits matter to you. Personally with Andreas Tonn – in Münster or by video.",
    expert: "Andreas Tonn · Insurance agent (Mehrfachagent) under § 34d GewO · in the insurance industry since 1991",
    primary: "Request a PKV initial consultation",
    secondary: "Have a PKV offer reviewed",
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
  takeaways: {
    title: "What you take away from the initial consultation",
    cards: [
      { title: "Understand your starting point", text: "We discuss your professional and family situation and your questions about private health insurance." },
      { title: "Know the next steps", text: "You learn which information and documents matter for a further review." },
      { title: "A basis for your decision", text: "We clarify which questions you should answer before a possible switch or a tariff comparison." },
    ],
    note: "Only the tariffs of the insurers we work with are compared.",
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
    title: "Your PKV consultation in Münster: at the office or by video",
    officeLabel: "Our insurance office:",
    consult: "The initial consultation takes place by phone, online or in person at the office or at a place of your choice. Advice is given in German, English and Russian.",
    tasks: [
      { q: "Are you thinking about switching from GKV to PKV?", a: "In the PKV initial consultation we put your starting point in context and clarify the next steps.", link: "Request a PKV initial consultation" },
      { q: "Do you already have a PKV offer?", a: "Together with you, we look at the offer, the benefits, the deductible and important contract details.", link: "Have a PKV offer reviewed" },
      { q: "Are you already privately insured?", a: "Our article on changing tariff explains which options exist within your current contract.", link: "Changing tariff in PKV" },
    ],
    duesseldorf: { text: "Do you live in Düsseldorf?", link: "PKV advice for Düsseldorf" },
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
    eyebrow: "Answers to the most important questions",
    title: "Frequently asked questions",
    items: [
      {
        q: "When can I switch to PKV as an employee?",
        a: "Employees can switch to private health insurance if their regular annual income exceeds the Jahresarbeitsentgeltgrenze (annual income threshold). The legislator sets this threshold anew every year, which is why we do not give a figure here. We are happy to explain the requirements and the current values in a conversation.",
        link: "PKV for employees",
      },
      {
        q: "How much does PKV cost?",
        a: "The premium depends on your age at entry, your state of health at the start of the contract, the chosen tariff and scope of benefits, and a possible deductible. Unlike in statutory health insurance, it does not depend on income. We do not give flat prices; in the initial consultation we discuss the factors that matter in your case.",
      },
      {
        q: "Can I return from PKV to statutory health insurance (GKV)?",
        a: "A return to statutory health insurance is only possible under certain conditions, for example when compulsory insurance newly arises. With increasing age, the options are severely restricted. The switch to PKV should therefore be carefully considered. Which routes exist in your case, we clarify during the consultation.",
      },
      {
        q: "How is the consultation remunerated?",
        a: "For our work as an insurance intermediary we receive a commission from the respective insurance company, which is included in the insurance premium. We do not receive any other benefits beyond this. We advise on tariffs of the insurers we work with. The information required by law is available in our Erstinformation.",
        link: "Erstinformation",
      },
      {
        q: "How does the initial consultation work?",
        a: "In the initial consultation we clarify your situation and goals by phone, online or in person and answer your questions about private health insurance. If you wish, an anonymous preliminary risk assessment with several insurers follows, only with your consent. After that, you decide calmly and without pressure how to proceed.",
      },
      {
        q: "Do you also advise online and in other languages?",
        a: "Yes. Advice is available by phone, by video or in person, in Münster and across Germany. Andreas Tonn advises in German, English and Russian. This website is also available in these three languages; legally binding texts such as the legal notice, privacy policy and Erstinformation are only available in German.",
      },
    ],
    more: "More questions in our guide",
  },
  pay: { eyebrow: "Transparency", title: "How is the consultation remunerated?" },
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
