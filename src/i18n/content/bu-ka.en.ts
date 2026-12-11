import type { BuContent, KaContent } from "./bu-ka.types";

/** ENTWURF – nicht fachlich geprüft, nicht veröffentlicht. Quelle der Aussagen: deutsche Seiten. */
export const buEn: BuContent = {
  meta: {
    title: "Occupational disability insurance (BU) in Münster | Advice | TONN",
    description:
      "BU advice in Münster and across Germany: protect your income, plan your monthly occupational disability benefit and prepare health questions carefully. Personal and non-binding.",
    name: "Occupational disability insurance",
    crumb: "Occupational disability insurance",
    serviceName: "Advice on occupational disability insurance",
    serviceType: "Insurance advice and insurance intermediation: occupational disability insurance",
  },
  hero: {
    eyebrow: "Occupational disability insurance",
    title: "What if your income suddenly stops",
    text: "Occupational disability insurance (Berufsunfähigkeitsversicherung, BU) protects your income if you can no longer practise your profession for health reasons. BU stands for Berufsunfähigkeit: the loss of your professional ability to work.",
    primary: "Arrange an initial consultation",
    secondary: "Have your BU reviewed",
    imageAlt: "Bright office with a desk, a laptop and a view over the city",
  },
  power: {
    eyebrow: "Your ability to work",
    title: "Your ability to work funds your life",
    text: "It makes more possible than just income. It creates security, independence and personal freedom.",
    chain: [
      { title: "Profession", text: "Your expertise and experience" },
      { title: "Income", text: "Your financial foundation" },
      { title: "Housing", text: "Your home and living environment" },
      { title: "Family", text: "People who count on you" },
      { title: "Future", text: "Your plans and goals" },
    ],
  },
  reality: {
    eyebrow: "Reality",
    title: "Occupational disability can affect anyone",
    text: "An illness or an accident can affect anyone – regardless of age, profession or life situation. Without cover, this can have considerable financial consequences.",
    link: "Learn more",
    imageAlt: "People relaxing by the lake in the evening light",
  },
  groups: {
    eyebrow: "For whom is BU especially important?",
    title: "Individual solutions for different paths in life",
    cta: "Learn more",
    large: {
      title: "Self-employed",
      text: "More flexibility, but no statutory protection. A BU secures your income and your entrepreneurial freedom.",
      alt: "Workspace with a laptop and plants in the sunlight",
    },
    small: [
      { title: "Employees", text: "Protection against loss of income – independent of your employer.", alt: "An employee's hands on a laptop in the office" },
      { title: "Career starters", text: "Get cover early – often on more favourable terms.", alt: "Bright living room with a sofa in the sunlight" },
    ],
  },
  rente: {
    eyebrow: "Orientation",
    title: "How much income do you want to protect?",
    text: "The right monthly occupational disability benefit (BU-Rente) depends on your personal income and expenses. Together we work out which level of cover fits your life.",
    cta: "Calculate the monthly benefit",
    card: {
      title: "Example calculation",
      rows: [
        ["Net income per month", "€3,000"],
        ["Example monthly occupational disability benefit", "€2,400"],
        ["Term", "until age 67"],
      ],
      note: "Example values only. The right cover is worked out individually.",
    },
  },
  health: {
    eyebrow: "Health questions",
    title: "Check first. Then apply",
    text: "Health questions are an important part of occupational disability insurance. We support you in preparing your answers carefully and, where needed, first check anonymously with several insurers what your chances of cover are.",
    cta: "About the risk assessment",
    imageAlt: "Consultation at a table with documents",
  },
  process: {
    eyebrow: "Our consultation process",
    title: "In a few steps to your individual protection",
    steps: [
      { title: "Initial consultation", text: "We analyse your situation and goals." },
      { title: "Needs analysis", text: "We determine the right insurance cover." },
      { title: "Comparing offers", text: "We compare suitable tariffs and terms from our insurance partners." },
      { title: "Decision", text: "You choose the right solution – transparent and comprehensible." },
    ],
    imageAlt: "Consultation table with a view of Münster's old town",
  },
  existing: {
    eyebrow: "Already insured?",
    title: "We review your existing contract",
    text: "We are happy to analyse your current occupational disability insurance and check whether it still fits your present life situation.",
    cta: "Have your contract reviewed",
  },
  faq: {
    eyebrow: "Frequently asked questions about BU",
    title: "Answers to the most important questions",
    items: [
      {
        q: "What is occupational disability?",
        a: "Occupational disability (Berufsunfähigkeit) exists if, for health reasons, you are likely to be permanently unable to practise your most recently practised profession, or only to a limited extent. How exactly this is defined is set out in the terms of the respective tariff.",
      },
      {
        q: "How high should the monthly occupational disability benefit be?",
        a: "That depends on your income, your running costs and your life situation. In a conversation we work out together which benefit amount suits you, instead of stating a flat figure.",
      },
      {
        q: "Until what age should the BU run?",
        a: "As a rule, the term is matched to the planned end of your working life. Which term makes sense for you is something we discuss based on your personal planning.",
      },
      {
        q: "What does a BU cost?",
        a: "The contribution depends, among other things, on age, profession, state of health, benefit amount and term. A flat statement would not be reputable – in the initial consultation you will receive an individual assessment.",
      },
      {
        q: "What is the difference from insurance against incapacity for gainful employment (Erwerbsunfähigkeit)?",
        a: "Insurance against incapacity for gainful employment (Erwerbsunfähigkeitsversicherung) generally only pays out if you can no longer pursue any gainful employment, or only to a very limited extent. BU, by contrast, is tied to your specific profession. The details differ depending on the tariff.",
      },
      {
        q: "Can I adjust my BU later?",
        a: "Depending on the tariff, there are options to adjust the cover later, for example on certain life events. Whether this is possible and under what conditions is something we check when choosing the tariff.",
      },
      {
        q: "What happens to my contribution in old age?",
        a: "How the contribution develops depends on the tariff. The terms set out whether the contribution stays the same or can change. We pay particular attention to this when comparing.",
      },
      {
        q: "How does an anonymous preliminary risk assessment work?",
        a: "Your health information is submitted to several insurers without your name – before an application is made. This way you can see in advance how your chances of cover are likely to look.",
      },
      {
        q: "Who needs occupational disability insurance?",
        a: "In principle anyone who lives on their earned income, that is employees, self-employed people and those starting their careers. The statutory pension for reduced earning capacity often replaces only part of the income. Occupational disability insurance pays an agreed monthly pension if you can no longer practise your profession permanently for health reasons.",
      },
      {
        q: "When is the best time to take out the policy and what matters in the health questions?",
        a: "The earlier you take it out, the lower the premiums usually are and the better the health assessment often turns out. It is important to answer all health questions completely and truthfully, because false information can jeopardise your cover. If you have pre-existing conditions, an anonymous risk enquiry can be sent to several insurers beforehand.",
      },
    ],
    more: "Show all questions",
  },
  finalCta: {
    eyebrow: "Get advice now",
    title: "Let's talk about your cover",
    text: "In a non-binding initial consultation we analyse your situation and together find the right solution.",
    cta: "Arrange an initial consultation",
    checks: ["Non-binding", "Personal", "Also possible by video"],
  },
};

export const kaEn: KaContent = {
  meta: {
    title: "Investment: personal advice in Münster | TONN",
    description: "Personal advice on investment in Münster. Together we look at your goals, your time horizon, and the opportunities, risks and costs.",
    name: "Investment",
    crumb: "Investment",
    serviceName: "Advice on investment",
    serviceType: "Investment planning and information",
  },
  hero: {
    eyebrow: "Investment in Münster",
    title: ["Your capital.", "Your future.", "A clear plan"],
    text: "Personal advice for your goals, your time horizon and your financial situation.",
    cta: "Arrange an initial consultation",
    imageAlt: "Light natural-stone façade of a building in the sunlight",
  },
  goals: {
    eyebrow: "Your goals. Our advice.",
    title: "What do you want to achieve?",
    items: [
      { title: "Build assets", text: "Regularly set money aside and discuss your own options for the future." },
      { title: "Provide for later", text: "Keep the standard of living you want in old age in view and include your existing provision." },
      { title: "Invest capital", text: "Develop a perspective for the capital you already have that fits your plans and your time horizon." },
    ],
  },
  questions: {
    eyebrow: "Understanding goals. Weighing options.",
    title: "Good decisions begin with good questions.",
    text: "A suitable investment begins with understanding your goals, your financial situation and your willingness to take risks.",
    items: [
      { title: "Your goals", text: "What do you want to achieve with your capital?" },
      { title: "Your time horizon", text: "When will you probably need the money you have invested?" },
      { title: "Your flexibility", text: "Which part of your money should remain available at short notice?" },
      { title: "Your attitude to risk", text: "How do you feel about fluctuations in value and possible losses?" },
    ],
  },
  consulting: {
    eyebrow: "From the first question to a clear plan.",
    title: ["Discuss in person.", "Decide in peace"],
    text: "We take the time to discuss your goals, your current situation and possible ways forward. In doing so, we look at opportunities, risks and costs in a transparent and understandable way.",
    imageAlt: "Conversation at a table with documents, a notebook and a pen",
    steps: [
      { title: "Initial consultation", text: "We get to know each other and talk about your goals and questions." },
      { title: "Clarifying the situation", text: "We look at your starting position, your time horizon and your financial room for manoeuvre." },
      { title: "Discussing options", text: "We explain the options discussed, with their opportunities, risks, costs and conditions." },
    ],
  },
  faq: {
    title: "Questions about investment",
    text: "Here you will find answers to frequently asked questions about the advice. We discuss your personal situation together in the conversation.",
    items: [
      { q: "What do we discuss in the initial consultation?", a: "In the initial consultation we talk about your goals, your starting situation and your most important questions. Together we clarify which information is useful for further advice." },
      { q: "Can I bring existing investments?", a: "Yes. Documents on existing investments help to understand your overall financial situation better. We clarify which documents are needed in the conversation." },
      { q: "How are risks and costs taken into account?", a: "For the options discussed, we also explain risks, costs, terms and conditions. These include possible fluctuations in value and losses, as well as the availability of your capital." },
      { q: "Do I have to decide straight away?", a: "No. The initial consultation serves to clarify your questions and goals. You decide in your own time whether you want to continue the advice." },
    ],
  },
  finalCta: {
    title: "What do you plan to do with your capital?",
    text: "Let's talk about your goals and the next steps. Personally and in peace.",
    cta: "Arrange an initial consultation",
  },
};
