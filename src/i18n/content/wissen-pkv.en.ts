import type { ArticleLabels, ArticleTranslation } from "./wissen.types";

/** ENTWURF – nicht fachlich/rechtlich geprüft, nicht veröffentlicht. Quelle der Aussagen: deutsche Beiträge. Werte für 2027 vor Veröffentlichung prüfen. */

export const articleLabelsEn: ArticleLabels = {
  home: "Home",
  guides: "Guides",
  breadcrumbAria: "Breadcrumbs",
  example: "Example",
  answerLabel: "In short",
  sourcesTitle: "Sources",
  sourceLang: "(in German)",
  relatedTitle: "Further reading",
  ctaTitle: "Still have a question?",
  ctaText: "Let's discuss what this information means for your personal situation.",
  ctaButton: "Arrange a personal conversation",
  phoneIntro: "Or call:",
};

export const topicsEn: Record<string, string> = {
  "Private Krankenversicherung": "Private health insurance",
  "Berufsunfähigkeit": "Occupational disability",
  Kapitalanlage: "Investment",
};

export const pkvOderGkvEn: ArticleTranslation = {
  slug: "pkv-oder-gkv",
  topic: "Private health insurance",
  title: "PKV or GKV: differences and decision criteria",
  seo: {
    title: "Private or statutory health insurance (PKV or GKV): decision guide | TONN",
    description: "Who can choose between statutory and private health insurance? Contributions, benefits and decision criteria in a clear overview.",
  },
  answer:
    "Whether PKV or GKV fits better depends on your situation. First it matters whether you can choose at all: that depends mainly on employment and income. After that, contribution development, family, health and your long-term planning are decisive. Private health insurance is not automatically the better solution.",
  blocks: [
    { t: "h2", text: "Can you choose at all?" },
    {
      t: "p",
      text: "The choice between statutory and private health insurance is not open to everyone. For employees, compulsory insurance in statutory health insurance ends when regular annual earnings exceed the annual earnings threshold (Jahresarbeitsentgeltgrenze, § 6 para. 1 no. 1 SGB V). From 1 January 2027 this compulsory insurance threshold (Versicherungspflichtgrenze) is €84,150 per year, which is €7,012.50 per month. If it is exceeded, compulsory insurance ends in principle at the end of the calendar year, provided that earnings also exceed the threshold for the following year (§ 6 para. 4 SGB V).",
    },
    {
      t: "p",
      text: "Civil servants (Beamte) are exempt from statutory health insurance if, under civil-service law, they are entitled to continued payment of salary and to government assistance with healthcare costs (Beihilfe) or free medical care (Heilfürsorge) (§ 6 para. 1 no. 2 SGB V). Self-employed people and freelancers can also insure privately. How this looks in your specific case depends on your form of employment and your previous insurance.",
    },
    { t: "link", text: "PKV for employees: switching, threshold and employer subsidy", href: "/private-krankenversicherung/angestellte" },
    { t: "link", text: "PKV for civil servants (Beamte): Beihilfe, residual-cost insurance and family", href: "/private-krankenversicherung/beamte" },
    { t: "link", text: "PKV for self-employed people and freelancers: tariffs, deductible and daily sickness allowance", href: "/private-krankenversicherung/selbststaendige" },
    { t: "link", text: "PKV advice in Münster: initial consultation and process", href: "/private-krankenversicherung" },
    { t: "h2", text: "How contributions differ" },
    {
      t: "p",
      text: "In statutory health insurance, the contribution is based on income subject to contributions. Income is only taken into account up to the contribution assessment ceiling (Beitragsbemessungsgrenze); from 1 January 2027 this is €76,500 per year. The general contribution rate is 14.6 percent, plus an additional contribution set by each health insurance fund (on average 2.9 percent). Employees and employers each bear half of the contributions. Children, spouses and registered partners can be covered free of charge through family insurance (Familienversicherung).",
    },
    {
      t: "p",
      text: "In private health insurance, the contribution does not depend on income but, among other things, on age and state of health at entry, the chosen tariff and scope of benefits, and a possible deductible. There is no free family insurance as in GKV; family members are insured individually. For old age, insurers build up ageing reserves (Alterungsrückstellungen). Contributions can nevertheless rise: insurers may adjust them if costs have risen permanently and an independent trustee agrees.",
    },
    { t: "h2", text: "Criteria for your decision" },
    {
      t: "ul",
      items: [
        "Eligibility: do you belong to the groups of people who can insure privately?",
        "Income and predictability: how secure is your income over the next few years, including during parental leave, part-time work or self-employment?",
        "Family: are you planning children, or is your partner not working? In PKV every person needs their own contract.",
        "Benefits: which benefits do you need? The statutory range of benefits is uniformly regulated; in PKV you agree it by contract.",
        "Health: in PKV the insurer asks health questions before the contract is concluded. Pre-existing conditions can lead to a risk surcharge, a benefit exclusion or rejection.",
        "Contribution in old age: how sustainable is the contribution even if your income falls?",
      ],
    },
    { t: "link", text: "Anonymous preliminary risk assessment: process, benefits and limits", href: "/wissen/anonyme-risikovoranfrage" },
    {
      t: "example",
      text: "An employee's income is above the compulsory insurance threshold for the first time. They are healthy but plan to have children in a few years. For them it is not only today's contribution that matters, but also how the costs for a family would develop in both systems.",
    },
    { t: "h2", text: "Limits of this overview" },
    {
      t: "p",
      text: "This article does not replace advice. Calculation figures such as the compulsory insurance threshold and the contribution assessment ceiling are adjusted every year; the values given apply from 1 January 2027. Whether a switch makes sense for you depends on your professional, health and financial situation. A later switch back to statutory health insurance is not possible in every case.",
    },
  ],
  sourceLabels: [
    "Federal Government: contribution assessment ceilings 2027 (compulsory insurance threshold, contribution assessment ceiling)",
    "Gesetze im Internet: § 6 SGB V, exemption from compulsory insurance",
    "Federal Ministry of Health: contributions to statutory health insurance",
    "BaFin: private health and long-term care insurance",
  ],
};

export const risikovoranfrageEn: ArticleTranslation = {
  slug: "anonyme-risikovoranfrage",
  topic: "Private health insurance",
  title: "Anonymous preliminary risk assessment: process, benefits and limits",
  seo: {
    title: "Anonymous preliminary risk assessment for PKV and BU | TONN",
    description:
      "Anonymous preliminary risk assessment (Risikovoranfrage) for PKV and BU: what it is, how it works, what information is needed and where its limits lie.",
  },
  answer:
    "An anonymous preliminary risk assessment (anonyme Risikovoranfrage) is an enquiry to insurers asking whether, and on what terms, they would insure a person, without giving a name or address. No application and no contract come into being. It helps above all with pre-existing health conditions. The insurers’ feedback is a preliminary assessment. If the information in the application matches that of the preliminary enquiry, the decision in our experience usually corresponds to the assessment. It only becomes binding when the insurer accepts the application.",
  blocks: [
    {
      t: "ul",
      items: [
        "Who it is for: people with pre-existing health conditions who want to take out private health insurance or occupational disability insurance.",
        "What it offers: you find out in advance whether, and on what terms, insurers would be likely to accept you, without your name being given.",
        "What it does not do: it is a preliminary assessment, not advice on tariff and terms. In our experience the decision usually corresponds to the assessment if the information matches; it only becomes binding when the application is accepted.",
      ],
    },
    { t: "h2", text: "What a preliminary risk assessment is for" },
    { t: "p", text: "Before a private health or occupational disability insurance policy is taken out, the insurer asks health questions. People with pre-existing conditions often do not know in advance how they will be assessed. A rejection or a risk surcharge can affect later applications. With the anonymous preliminary risk assessment, the assessment can be clarified in advance." },
    { t: "h2", text: "Who it is suitable for" },
    { t: "p", text: "A preliminary risk assessment is worth considering if the insurer asks health questions before concluding the contract and you have pre-existing conditions. This applies to private health insurance as well as to occupational disability insurance." },
    { t: "h3", text: "For private health insurance" },
    { t: "p", text: "Anyone who wants to join private health insurance or change insurer has to answer health questions. Pre-existing conditions can lead to a risk surcharge, a benefit exclusion or rejection. With the preliminary assessment, you clarify this in advance, before you submit an application." },
    { t: "link", text: "Private health insurance: overview and advice", href: "/private-krankenversicherung" },
    { t: "h3", text: "For occupational disability insurance" },
    { t: "p", text: "Before occupational disability insurance, too, the insurer asks health questions. How to prepare for them and why complete information matters is explained in the article on health questions in BU." },
    { t: "link", text: "Health questions in BU: preparation and complete information", href: "/wissen/gesundheitsfragen-bu" },
    { t: "h2", text: "How it works" },
    {
      t: "ul",
      items: [
        "Your health information is carefully compiled together.",
        "An intermediary or service provider submits it to several insurers without your name and without your address. This is because the same condition can be assessed differently depending on the insurer.",
        "The insurers report back whether and how they would accept the risk.",
        "Possible outcomes are standard acceptance, risk surcharge, benefit exclusion or rejection.",
        "Only then do you decide whether, and with which insurer, you submit an application.",
      ],
    },
    {
      t: "p",
      text: "The Verbraucherzentrale consumer advice centre recommends an anonymous preliminary risk assessment, using occupational disability insurance as its example, if difficulties are to be expected because of pre-existing conditions. The Verbraucherzentrale mentions as an advantage that, with pre-existing conditions, you do not end up in the insurers’ data records.",
    },
    {
      t: "p",
      text: "The insurers’ feedback is a preliminary assessment. If the information in the application matches that of the preliminary enquiry, the decision in our experience usually corresponds to the assessment. It only becomes binding when the insurer accepts the application.",
    },
    { t: "h3", text: "Example: back treatment before a BU policy" },
    { t: "p", text: "A person had back treatment some years ago and wants to take out occupational disability insurance. Through the anonymous preliminary assessment, they find out which insurers would accept them without a surcharge, with a surcharge or with a benefit exclusion, and can then submit an application to a suitable provider in a targeted way." },
    { t: "cta", text: "You have pre-existing conditions and would like to know whether an anonymous preliminary risk assessment makes sense in your case? We are happy to discuss this in person.", label: "Arrange a personal conversation" },
    { t: "h2", text: "Why complete information matters" },
    { t: "p", text: "The following also applies to the preliminary assessment: the information must match what you later state in the application. Under § 19 VVG, you must disclose to the insurer the risk-relevant circumstances known to you that it asks about in text form (Textform). If this duty of disclosure (Anzeigepflicht) is breached, the insurer can, under certain conditions, withdraw from the contract, terminate it or adjust it. A favourable result based on incomplete information therefore does not help you." },
    { t: "h2", text: "Limits of the preliminary risk assessment" },
    {
      t: "ul",
      items: [
        "The feedback is a preliminary assessment and does not replace an insurance application. It only becomes binding when the insurer accepts the application. It relates to the information submitted and the conditions stated in it.",
        "Not every insurer accepts anonymous enquiries. An experienced intermediary generally knows which ones do.",
        "Results can change if your health or your information changes.",
        "It does not replace advice on tariff and terms. Acceptance alone says nothing yet about whether the contract suits you.",
      ],
    },
    { t: "h2", text: "Does this also apply to term life insurance?" },
    {
      t: "p",
      text: "Before taking out term life insurance (Risikolebensversicherung), the insurer also asks health questions. An anonymous preliminary enquiry is generally possible here too, but whether an insurer accepts one varies by provider. The same limits apply as for private health insurance and occupational disability insurance: the answer relates to the information you submit, does not replace an application and requires complete information.",
    },
    { t: "h2", text: "Further pages" },
    { t: "link", text: "PKV for civil servants (Beamte): Beihilfe, residual-cost insurance and family", href: "/private-krankenversicherung/beamte" },
    { t: "link", text: "PKV for employees: switching, threshold and employer subsidy", href: "/private-krankenversicherung/angestellte" },
    { t: "link", text: "PKV for self-employed people and freelancers: tariffs, deductible and daily sickness allowance", href: "/private-krankenversicherung/selbststaendige" },
    { t: "link", text: "Occupational disability insurance: protection and advice", href: "/berufsunfaehigkeitsversicherung" },
  ],
sourceLabels: [
    "Verbraucherzentrale: occupational disability, how to protect yourself against loss of income",
    "Gesetze im Internet: § 19 VVG, duty of disclosure",
    "BaFin: private health and long-term care insurance (notes on health questions)",
  ],
  faq: [
    { q: "What is an anonymous preliminary risk assessment?", a: "In an anonymous preliminary risk assessment, your health information is submitted to several insurers without your name and address. The insurers report back whether, and on what terms, they would accept you: standard acceptance, risk surcharge, benefit exclusion or rejection. The feedback is a preliminary assessment; neither an application nor a contract comes into being. Only afterwards do you decide whether to submit an application." },
    { q: "Who is an anonymous preliminary risk assessment worthwhile for?", a: "Above all for people with pre-existing conditions who want to take out private health insurance or occupational disability insurance, including when changing insurer. The Verbraucherzentrale recommends the preliminary enquiry especially if problems are to be feared because of pre-existing conditions. Whether it is worthwhile in your case, we are happy to clarify in a personal conversation." },
    { q: "How does the preliminary risk assessment work and how long does it take?", a: "Your health information is compiled together and submitted to several insurers without name and address. They report back whether and how they would accept the risk. How long this takes depends on how quickly the insurers reply. We therefore cannot promise a fixed duration." },
    { q: "What information and documents are needed?", a: "What is needed is your health information, matching the questions the insurer asks in text form. This includes, for example, doctor visits, diagnoses and treatments. It is best to compile them from your documents and not only from memory. Which documents help in an individual case, we discuss together." },
    { q: "Is the preliminary risk assessment really anonymous, and who sees the data?", a: "Anonymous means: the information goes to the insurers without your name and without your address. The insurers asked do see your health information, otherwise they could not assess the risk. The Verbraucherzentrale mentions as an advantage that, with pre-existing conditions, you do not end up in the insurers’ data records." },
    { q: "What if the insurer later asks for different information?", a: "The information in the application must match that of the preliminary enquiry. Under § 19 VVG, you must disclose the circumstances the insurer asks about in text form. If this duty is breached, the insurer can, under certain conditions, withdraw, terminate or adjust the contract. If the information matches, the decision in our experience usually corresponds to the assessment. It only becomes binding when the insurer accepts the application." },
    { q: "Does the preliminary risk assessment also apply to term life insurance?", a: "This article describes the preliminary risk assessment for private health insurance and occupational disability insurance. Whether an anonymous preliminary enquiry is possible for term life insurance (Risikolebensversicherung) depends on whether the insurer concerned accepts it. Not every insurer does. What is possible in your case, we clarify in a personal conversation." },
  ],
  cta: { title: "Discuss your situation in person", text: "We clarify together whether an anonymous preliminary risk assessment makes sense for you and how your information is carefully prepared.", label: "Arrange a personal conversation" },
};

export const tarifwechselEn: ArticleTranslation = {
  slug: "tarifwechsel-pkv",
  faq: [
    {
      q: "Can I change the tariff within my private health insurance?",
      a: "Yes. Under § 204 VVG, policyholders have the right to switch to another tariff of the same insurer with equivalent insurance cover. For additional benefits in the new tariff, the insurer may require a health assessment or charge a risk surcharge. A tariff change can help to stabilise premiums, but it should always be examined with a view to the benefits.",
    },
  ],
  topic: "Private health insurance",
  title: "Changing tariff in PKV: options within an existing contract",
  seo: {
    title: "Changing your PKV tariff under § 204 VVG: your options | TONN",
    description: "When is a tariff change possible in PKV, what happens to the ageing reserves and what should you look out for before switching?",
  },
  answer:
    "Privately insured people can require the insurer to let them switch to another tariff with similar insurance cover (§ 204 VVG). Acquired rights and the ageing reserves (Alterungsrückstellung) are credited in the process. For higher or more comprehensive benefits, however, the insurer may require a risk surcharge, a benefit exclusion or a waiting period.",
  blocks: [
    { t: "h2", text: "What the law provides" },
    {
      t: "p",
      text: "Under § 204 para. 1 VVG, you can require the insurer to accept applications to switch to other tariffs with similar insurance cover. The rights acquired under the contract and the ageing reserves must be credited. A switch can make sense if you want to lower the contribution or obtain better cover.",
    },
    { t: "h2", text: "Switching with additional benefits" },
    {
      t: "p",
      text: "If the benefits in the new tariff are higher or more comprehensive, the insurer may require a benefit exclusion, an appropriate risk surcharge or a waiting period (Wartezeit) for the additional benefit. BaFin points out that a health assessment (Gesundheitsprüfung) is also possible for this. You can avoid this by waiving the additional benefit.",
    },
    { t: "h2", text: "Advice and information from the insurer" },
    {
      t: "p",
      text: "According to BaFin's guidance, the insurer must take the rights acquired so far into account and advise on a tariff change. In the case of contribution adjustments, it must also point out the right to switch. It is best to request target tariffs and their terms in writing before you decide.",
    },
    { t: "h2", text: "Switching to another insurer" },
    {
      t: "p",
      text: "Switching to another insurer is something different from a tariff change within the existing contract. According to BaFin, for contracts concluded after 2009 part of the ageing reserves can be transferred, but not for older contracts. In addition, the new insurer asks health questions and, except in the basic tariff, is not obliged to accept you.",
    },
    { t: "h2", text: "Basic tariff" },
    {
      t: "p",
      text: "Switching to the basic tariff (Basistarif) is only possible under § 204 VVG under certain conditions, including a contract concluded after 2009 and an age over 55 years, or receipt of a pension or need for assistance (Hilfebedürftigkeit). In the basic tariff, risk surcharges and benefit exclusions are not permitted. It is to be understood as an option, not as a standard solution.",
    },
    { t: "h2", text: "Checklist before a switch" },
    {
      t: "ul",
      items: [
        "Which benefits fall away or are added? Compare benefit descriptions, not just the contribution.",
        "How do deductible and contribution development affect you in the long term?",
        "Does the insurer require a surcharge, exclusion, waiting period or health assessment for additional benefits?",
        "Are the ageing reserves and acquired rights credited in a comprehensible way?",
        "Do you have all commitments and terms in writing?",
      ],
    },
    { t: "link", text: "Anonymous preliminary risk assessment: process, benefits and limits", href: "/wissen/anonyme-risikovoranfrage" },
    {
      t: "example",
      text: "A person pays a high contribution in their current tariff and is considering a tariff with a higher deductible from the same insurer. Because the benefits are not more comprehensive, the switch may be possible without a health assessment. Whether it makes sense depends on whether they could bear the higher deductible in an emergency.",
    },
    {
      t: "p",
      text: "Which options exist in your contract can only be judged on the basis of your terms and tariffs. This overview does not replace legal or professional advice.",
    },
  ],
  sourceLabels: [
    "Gesetze im Internet: § 204 VVG, change of tariff",
    "BaFin: private health and long-term care insurance",
    "BaFin: health and long-term care insurance (overview)",
  ],
};
