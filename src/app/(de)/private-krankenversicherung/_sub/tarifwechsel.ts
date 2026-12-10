import type { SubPageContent } from "./types";

/** Zielseite „PKV Tarifwechsel“. Inhalte stützen sich auf § 204 VVG, die BaFin und den PKV-Verband (siehe sources) und stehen nicht im Widerspruch zum Ratgeber-Beitrag /wissen/tarifwechsel-pkv. */
export const tarifwechsel: SubPageContent = {
  path: "/private-krankenversicherung/tarifwechsel",
  updated: "Dezember 2026",
  crumb: "Tarifwechsel in der PKV",
  title: "Tarifwechsel in der PKV: Möglichkeiten im bestehenden Vertrag",
  answer:
    "Privat Krankenversicherte können nach § 204 VVG vom Versicherer verlangen, in einen anderen Tarif mit gleichartigem Versicherungsschutz zu wechseln. Die aus dem Vertrag erworbenen Rechte und die Alterungsrückstellung werden angerechnet. Für Mehrleistungen im neuen Tarif darf der Versicherer allerdings eine Gesundheitsprüfung, einen Risikozuschlag, einen Leistungsausschluss oder eine Wartezeit verlangen. Ob ein Wechsel sinnvoll ist, hängt von Ihrem Vertrag, Ihren Zielen und den möglichen Zieltarifen ab.",
  blocks: [
    { t: "h2", text: "Was ist ein Tarifwechsel in der PKV?" },
    {
      t: "p",
      text: "Bei einem Tarifwechsel bleiben Sie bei Ihrem Versicherer und wechseln innerhalb des bestehenden Versicherungsverhältnisses in einen anderen Tarif. Das Gesetz räumt Ihnen dieses Recht in § 204 Abs. 1 VVG ein: Der Versicherer muss Anträge auf Wechsel in andere Tarife mit gleichartigem Versicherungsschutz annehmen und dabei die aus dem Vertrag erworbenen Rechte und die Alterungsrückstellung anrechnen.",
    },
    {
      t: "p",
      text: "Nach Angaben des PKV-Verbands besteht dieser Anspruch jederzeit. Ein Tarifwechsel ist etwas anderes als ein Wechsel zu einem anderen Versicherer. Dort stellt der neue Versicherer eigene Gesundheitsfragen, und die Alterungsrückstellung wird nach Angaben der BaFin nur teilweise und nur bei Verträgen übertragen, die nach dem 1. Januar 2009 abgeschlossen wurden.",
    },
    {
      t: "note",
      label: "Gut zu wissen",
      text: "„Gleichartiger Versicherungsschutz“ bedeutet: Das Wechselrecht bezieht sich auf Tarife, die zu Ihrem bisherigen Schutz passen. Welche Tarife Ihr Versicherer dafür anbietet, erfahren Sie von ihm. Sie können die Zieltarife und deren Bedingungen schriftlich anfordern.",
    },

    { t: "h2", text: "Wann kann ein Tarifwechsel in Betracht kommen?" },
    {
      t: "p",
      text: "Nach Angaben des PKV-Verbands gibt es zwei typische Beweggründe: den Wunsch nach zusätzlichen Leistungen oder den Wunsch, die Höhe des Beitrags zu beeinflussen. Auch die BaFin nennt beides als mögliche Gründe. Typische Anlässe sind:",
    },
    {
      t: "ul",
      items: [
        "Beitragsanpassungen: Nach einer Erhöhung prüfen viele Versicherte, ob ein anderer Tarif ihres Versicherers besser zu ihrer Situation passt.",
        "Selbstbehalt: Tarife unterscheiden sich in der Selbstbeteiligung. Ein höherer Selbstbehalt kann den Beitrag verändern, bedeutet im Leistungsfall aber höhere eigene Kosten.",
        "Leistungen: Die Lebenssituation ändert sich, zum Beispiel durch Familie, Beruf oder Selbstständigkeit, und der Schutz soll angepasst werden.",
      ],
    },
    {
      t: "note",
      label: "Beispiel (vereinfacht)",
      text: "Eine Person prüft einen Tarif desselben Versicherers mit höherem Selbstbehalt. Sind die Leistungen nicht umfassender als im bisherigen Tarif, ist für den Wechsel nicht zwingend eine Gesundheitsprüfung nötig. Ob der Wechsel sinnvoll ist, hängt davon ab, ob sie den höheren Selbstbehalt im Ernstfall tragen könnte. Eine Aussage über die Höhe einer Veränderung des Beitrags lässt sich nur anhand der konkreten Tarife treffen.",
    },

    { t: "h2", text: "Beitragserhöhung in der PKV und Tarifwechsel" },
    {
      t: "p",
      text: "Die Beiträge in der PKV können vom Versicherer angepasst werden, wenn sich die Kosten ändern. Nach Angaben der BaFin kann bei einer Beitragsanpassung auch die vereinbarte Selbstbeteiligung angepasst werden. Der Versicherer muss Sie bei Beitragsanpassungen auf Ihr Recht zum Tarifwechsel hinweisen. Nach Angaben des PKV-Verbands gilt das besonders für ältere Versicherte, die konkrete Wechselmöglichkeiten genannt bekommen.",
    },
    {
      t: "p",
      text: "Ein Tarifwechsel ist nur eine von mehreren Möglichkeiten, mit einer Beitragsanpassung umzugehen, und führt nicht automatisch zu einem niedrigeren Beitrag. Der PKV-Verband weist darauf hin, dass es im eigenen Interesse sein kann, auf kurzfristige Beitragssenkungen zu verzichten, um langfristig das bestehende Leistungsniveau zu erhalten. Lesen Sie das Anschreiben des Versicherers zur Anpassung in Ruhe und klären Sie Fragen, bevor Sie eine Entscheidung treffen.",
    },

    { t: "h2", text: "Was Sie vor einem Wechsel beachten sollten" },
    {
      t: "ul",
      items: [
        "Leistungsunterschiede: Stellen Sie Mehr- und Minderleistungen des Zieltarifs gegenüber Ihrem bisherigen Schutz genau gegenüber, nicht nur den Beitrag.",
        "Gesundheitsprüfung und Risikozuschläge: Sind die Leistungen im neuen Tarif höher oder umfassender, darf der Versicherer für die Mehrleistung einen Leistungsausschluss oder einen angemessenen Risikozuschlag verlangen. Nach Angaben der BaFin ist dafür auch eine Gesundheitsprüfung möglich. Einen Risikozuschlag und eine Wartezeit können Sie abwenden, indem Sie für die Mehrleistung einen Leistungsausschluss vereinbaren.",
        "Wartezeiten: Für die Mehrleistung kann der Versicherer nach § 204 VVG auch eine Wartezeit verlangen.",
        "Abgewählte Leistungen: Nach den Tarifwechsel-Leitlinien des PKV-Verbands können abgewählte Leistungen später nicht ohne Risikoprüfung wieder versichert werden. Das gilt auch für einen Rückwechsel in den früheren Tarif, wenn dieser mehr Leistungen enthält.",
        "Unisex-Tarife: Ein Wechsel aus einem Unisex-Tarif in einen Tarif mit geschlechtsabhängiger Kalkulation (Bisex-Tarif) ist nach § 204 VVG ausgeschlossen.",
        "Fristen: Nach den Leitlinien des PKV-Verbands, die die meisten Krankheitsvollversicherer anwenden, werden Wechselanfragen innerhalb von 15 Arbeitstagen beantwortet. Planen Sie Rückfragen und Unterlagen ein und halten Sie Zusagen schriftlich fest.",
      ],
    },
    {
      t: "p",
      text: "Wichtig ist auch die Reihenfolge: Klären Sie zuerst Ihr Ziel und welche Leistungen Ihnen künftig wichtig sind, bevor Sie sich einzelne Tarife ansehen.",
    },

    { t: "h2", text: "Basistarif und Standardtarif: Informationen" },
    {
      t: "p",
      text: "Standardtarif und Basistarif sind nach Angaben der BaFin branchenweit einheitliche Tarife der PKV für Menschen mit geringem Einkommen. Beide begrenzen die Beiträge und bieten weniger Leistungen als normale PKV-Tarife. Die folgenden Angaben dienen nur der Information. Wir sprechen dazu keine Empfehlung aus.",
    },
    {
      t: "ul",
      items: [
        "Standardtarif: Ihn können nach Angaben der BaFin nur Personen wählen, die vor dem 1. Januar 2009 zur PKV gewechselt sind. Zudem hängt er von Alter und Einkommen ab.",
        "Basistarif: Der Wechsel unter Anrechnung der erworbenen Rechte und der Alterungsrückstellung ist nach § 204 VVG nur unter bestimmten Voraussetzungen möglich, zum Beispiel wenn der Vertrag nach dem 1. Januar 2009 abgeschlossen wurde, bei Vollendung des 55. Lebensjahres oder bei Hilfebedürftigkeit nach dem Zweiten oder Zwölften Buch Sozialgesetzbuch.",
      ],
    },
    {
      t: "p",
      text: "Voraussetzungen, Beitrag und Leistungen dieser Tarife sollten Sie vorab mit Ihrem Versicherer klären. Der Basistarif ist eine Möglichkeit in besonderen Lebenslagen, keine Standardlösung.",
    },

    { t: "h2", text: "So läuft die Beratung ab" },
    {
      t: "ul",
      items: [
        "Erstgespräch: Sie schildern Ihre Situation und was Sie mit einem Tarifwechsel erreichen möchten. Das Gespräch ist unverbindlich und findet persönlich statt, auf Wunsch in Münster oder per Video.",
        "Unterlagen: Hilfreich sind Versicherungsschein, Tarifbezeichnung und das letzte Schreiben zur Beitragsanpassung. Bitte senden Sie vorab keine Gesundheitsdaten.",
        "Zieltarife: Wir besprechen gemeinsam, welche Fragen an Ihren Versicherer sinnvoll sind und welche Zieltarife und Bedingungen Sie dort anfordern können.",
        "Entscheidung: Wir ordnen die Unterschiede ein, damit Sie in Ruhe entscheiden können. Die Entscheidung treffen Sie.",
      ],
    },
    {
      t: "p",
      text: "Welche Möglichkeiten in Ihrem Vertrag bestehen, lässt sich nur anhand Ihrer Bedingungen und Tarife beurteilen.",
    },
    { t: "link", text: "Ausführlich im Ratgeber: Tarifwechsel in der PKV, Möglichkeiten im bestehenden Vertrag", href: "/wissen/tarifwechsel-pkv" },
    { t: "link", text: "PKV für Angestellte: Wechsel, Grenze und Zuschuss", href: "/private-krankenversicherung/angestellte" },
    { t: "link", text: "PKV für Selbstständige und Freiberufler: Tarife, Selbstbehalt und Krankentagegeld", href: "/private-krankenversicherung/selbststaendige" },
    { t: "link", text: "PKV für Beamte: Beihilfe, Restkostenversicherung und Familie", href: "/private-krankenversicherung/beamte" },
    { t: "link", text: "Kontakt aufnehmen", href: "/kontakt" },
    {
      t: "p",
      text: "Diese Seite ist eine allgemeine Information und ersetzt keine persönliche Beratung.",
    },
  ],
  faq: [
    {
      q: "Kann ich in meiner privaten Krankenversicherung den Tarif wechseln?",
      a: "Ja. Nach § 204 Abs. 1 VVG können Sie vom Versicherer verlangen, dass er Anträge auf Wechsel in andere Tarife mit gleichartigem Versicherungsschutz annimmt. Der Wechsel erfolgt innerhalb Ihres bestehenden Versicherungsverhältnisses bei demselben Versicherer.",
    },
    {
      q: "Wird die Alterungsrückstellung bei einem Tarifwechsel angerechnet?",
      a: "Ja. Bei einem Tarifwechsel im bestehenden Vertrag sind die aus dem Vertrag erworbenen Rechte und die Alterungsrückstellung anzurechnen (§ 204 Abs. 1 VVG). Bei einem Wechsel zu einem anderen Versicherer ist das anders: Nach Angaben der BaFin wird die Alterungsrückstellung dann nur teilweise und nur bei Verträgen übertragen, die nach dem 1. Januar 2009 abgeschlossen wurden.",
    },
    {
      q: "Muss ich bei einem Tarifwechsel erneut Gesundheitsfragen beantworten?",
      a: "Das hängt vom Zieltarif ab. Sind die Leistungen im neuen Tarif höher oder umfassender, kann der Versicherer für die Mehrleistung einen Leistungsausschluss, einen angemessenen Risikozuschlag und insoweit auch eine Wartezeit verlangen. Nach Angaben der BaFin ist auch eine Gesundheitsprüfung möglich. Sie können Risikozuschlag und Wartezeit abwenden, indem Sie für die Mehrleistung einen Leistungsausschluss vereinbaren. Beantworten Sie Gesundheitsfragen immer vollständig und wahrheitsgemäß.",
    },
    {
      q: "Was kann ich tun, wenn meine PKV-Beiträge steigen?",
      a: "Beitragsanpassungen sind in der PKV möglich, wenn sich die Kosten ändern. Der Versicherer muss Sie dabei auf Ihr Recht zum Tarifwechsel hinweisen. Ein Tarifwechsel ist eine von mehreren Möglichkeiten und führt nicht automatisch zu einem niedrigeren Beitrag. Prüfen Sie Leistungsunterschiede, Selbstbehalt und mögliche Risikozuschläge und lassen Sie sich Zieltarife und Bedingungen schriftlich geben. Nach Angaben der BaFin kann bei einer Beitragsanpassung auch die Selbstbeteiligung angepasst werden.",
    },
    {
      q: "Was sind Basistarif und Standardtarif?",
      a: "Beide sind nach Angaben der BaFin branchenweit einheitliche Tarife der PKV für Menschen mit geringem Einkommen, die die Beiträge begrenzen und weniger Leistungen bieten als normale PKV-Tarife. Den Standardtarif können nur Personen wählen, die vor dem 1. Januar 2009 zur PKV gewechselt sind. Der Wechsel in den Basistarif ist nach § 204 VVG nur unter bestimmten Voraussetzungen möglich. Das ist eine allgemeine Information, keine Empfehlung.",
    },
  ],
  sources: [
    { label: "Gesetze im Internet: § 204 VVG, Tarifwechsel", url: "https://www.gesetze-im-internet.de/vvg_2008/__204.html" },
    { label: "BaFin: Private Kranken- und Pflegepflichtversicherung (häufige Fragen)", url: "https://www.bafin.de/DE/verbraucherinnen-verbraucher/themen-finanzprodukte/versicherungen/kranken-pflegeversicherung/kranken-pflegeversicherung.html" },
    { label: "PKV-Verband: Tarifwechsel-Leitlinien der Privaten Krankenversicherung (Branchenverband)", url: "https://www.pkv.de/wissen/beitraege/pkv-tarifwechsel-leitlinien/" },
    { label: "PKV-Verband: Interview zum Tarifwechsel, 13. November 2023 (Branchenverband)", url: "https://www.pkv.de/verband/presse/meldungen/ueber-einen-tarifwechsel-unbedingt-zuerst-mit-dem-versicherer-sprechen/" },
  ],
};
