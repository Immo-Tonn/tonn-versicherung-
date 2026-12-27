/**
 * PKV-Check: Fragen, Verzweigungen und Ergebnistexte.
 *
 * So liest man diese Datei:
 *  - FRAGEN: in dieser Reihenfolge gestellt. „wenn“ = die Frage kommt nur, wenn die genannten Antworten gegeben wurden.
 *    Mehrere Bedingungen in [ … ] bedeuten „eine davon reicht“. „endetBei“ = nach dieser Antwort kommt sofort das Ergebnis.
 *  - ERGEBNISSE: das erste Ergebnis, dessen „wenn“ passt, wird gezeigt.
 *  - BAUSTEINE: zusätzliche Punkte, die zu jedem Ergebnis kommen können (Kinder, Grund für den Check).
 *  - „fuerAndreas“ wird nie angezeigt: Hinweise zum Prüfen.
 *
 * Die Antworten werden nur im Browser gehalten und nirgends gespeichert oder gesendet.
 * Keine Fragen zur Gesundheit, kein genaues Einkommen, kein Geburtsdatum.
 */
import { besondereGrenzeBestand, besondereGrenzeJahr, grenzeAb, grenzeJahr, grenzeText, versicherungspflichtgrenze } from "./rechengroessen.ts";

/* ------------------------------------------------------------------ Typen */

export type FrageId = "beruf" | "versichert" | "einkommen" | "einnahmen" | "beihilfe" | "naechstes" | "warum" | "klaeren" | "kinder" | "alter";

export type Antworten = Partial<Record<FrageId, string>>;

/** Alle genannten Fragen müssen eine der aufgeführten Antworten haben. */
export type Bedingung = Partial<Record<FrageId, readonly string[]>>;
/** Eine Bedingung oder eine Liste („eine davon reicht“) */
export type Wenn = Bedingung | readonly Bedingung[];

export type Option = { id: string; label: string; hinweis?: string };

export type Frage = {
  id: FrageId;
  titel: string;
  hinweis?: string;
  optionen: readonly Option[];
  wenn?: Wenn;
  /** Nach einer dieser Antworten endet der Check sofort mit dem Ergebnis. */
  endetBei?: readonly string[];
  fuerAndreas?: string;
};

export type Punkt = {
  titel: string;
  text: string;
  /** „Angezeigt, weil …“ */
  weil: string;
  wenn?: Wenn;
  fuerAndreas?: string;
};

/** Text, der nur unter einer Bedingung erscheint, optional mit Quelle und Prüfhinweis */
export type Zeile = string | { text: string; wenn?: Wenn; quelle?: { label: string; url: string }; fuerAndreas?: string };

export type Ergebnis = {
  id: "unterGrenze" | "bestand" | "angestellt" | "selbststaendig" | "beamte" | "sonstige";
  wenn: Wenn;
  titel: string;
  /** optional abweichender Titel (erster passender gilt) */
  titelVarianten?: readonly { wenn: Wenn; titel: string }[];
  einleitung: string;
  einleitungVarianten?: readonly { wenn: Wenn; text: string }[];
  punkte: readonly Punkt[];
  /** Nur wenn sonst weniger als 3 Punkte zusammenkommen, werden diese Punkte der Reihe nach ergänzt. */
  reserve?: readonly Punkt[];
  fragen: readonly Zeile[];
  /** Vor- und Nachteile gleichrangig; leer = Abschnitt entfällt */
  dafuer: readonly Zeile[];
  dagegen: readonly Zeile[];
  link: { text: string; href: string };
  /** false = keine große Terminschaltfläche, nur ein Textlink (z. B. wenn die PKV derzeit nicht möglich ist) */
  terminHervorheben: boolean;
  /** Bei diesen Antworten nur ein Textlink statt der großen Terminschaltfläche */
  terminLeiseWenn?: Wenn;
  fuerAndreas?: string;
};

export type Warnung = { id: string; titel: string; text: string; wenn: Wenn; nichtBei?: readonly Ergebnis["id"][]; nurBei?: readonly Ergebnis["id"][] };

/* ------------------------------------------------------------------ Fragen */

/** Wer noch nicht privat versichert ist */
const NICHT_PRIVAT = ["gesetzlich", "anders"] as const;

export const FRAGEN: readonly Frage[] = [
  {
    id: "beruf",
    titel: "Was machen Sie beruflich?",
    optionen: [
      { id: "angestellt", label: "Ich bin angestellt" },
      { id: "selbststaendig", label: "Ich bin selbstständig oder freiberuflich tätig" },
      { id: "verbeamtet", label: "Ich bin verbeamtet" },
      { id: "anwaerter", label: "Ich bin Anwärter/in oder im Referendariat" },
      { id: "studium", label: "Ich studiere" },
      { id: "nichtBerufstaetig", label: "Ich bin zurzeit nicht berufstätig" },
    ],
  },
  {
    id: "versichert",
    titel: "Wie sind Sie zurzeit krankenversichert?",
    optionen: [
      { id: "gesetzlich", label: "Gesetzlich", hinweis: "Auch, wenn Sie familienversichert sind." },
      { id: "privat", label: "Privat" },
      { id: "anders", label: "Anders oder ich bin nicht sicher" },
    ],
  },
  {
    id: "einkommen",
    wenn: { beruf: ["angestellt"], versichert: NICHT_PRIVAT },
    titel: `Verdienen Sie mehr als ${grenzeJahr} brutto im Jahr?`,
    hinweis: `Ab dieser Grenze können Angestellte in der Regel in die private Krankenversicherung wechseln. Sie gilt ab dem 1. Januar ${versicherungspflichtgrenze.jahr}.`,
    optionen: [
      { id: "ja", label: "Ja" },
      { id: "nein", label: "Nein" },
      { id: "unsicher", label: "Ich liege knapp an der Grenze oder bin nicht sicher" },
    ],
    endetBei: ["nein"],
  },
  {
    id: "einnahmen",
    wenn: { beruf: ["selbststaendig"], versichert: NICHT_PRIVAT },
    titel: "Wie regelmäßig sind Ihre Einnahmen?",
    optionen: [
      { id: "gleichmaessig", label: "Ziemlich gleichmäßig" },
      { id: "schwankend", label: "Sie schwanken stark" },
      { id: "anfang", label: "Ich fange gerade erst an" },
    ],
  },
  {
    id: "beihilfe",
    wenn: { beruf: ["verbeamtet", "anwaerter"], versichert: NICHT_PRIVAT },
    titel: "Bekommen Sie Beihilfe?",
    hinweis: "Dann übernimmt Ihr Dienstherr einen Teil Ihrer Krankheitskosten.",
    optionen: [
      { id: "ja", label: "Ja" },
      { id: "nein", label: "Nein, für mich gilt Heilfürsorge oder eine andere Regelung" },
      { id: "unsicher", label: "Ich bin nicht sicher" },
    ],
  },
  {
    id: "naechstes",
    wenn: { beruf: ["studium", "nichtBerufstaetig"], versichert: NICHT_PRIVAT },
    titel: "Was kommt bei Ihnen als Nächstes?",
    optionen: [
      { id: "anstellung", label: "Eine Anstellung" },
      { id: "selbststaendigkeit", label: "Eine Selbstständigkeit" },
      { id: "verbeamtung", label: "Eine Verbeamtung" },
      { id: "offen", label: "Das ist noch offen" },
    ],
  },
  {
    id: "warum",
    wenn: { beruf: ["angestellt", "selbststaendig", "verbeamtet", "anwaerter"], versichert: NICHT_PRIVAT },
    titel: "Warum denken Sie gerade über die private Krankenversicherung nach?",
    optionen: [
      { id: "leistungen", label: "Ich wünsche mir bessere Leistungen" },
      { id: "beitragHoch", label: "Mein jetziger Beitrag kommt mir hoch vor" },
      { id: "situation", label: "Meine berufliche Situation ändert sich" },
      { id: "informieren", label: "Ich möchte mich erst einmal informieren" },
    ],
  },
  {
    id: "klaeren",
    wenn: { versichert: ["privat"] },
    titel: "Was möchten Sie bei Ihrer privaten Krankenversicherung klären?",
    optionen: [
      { id: "gestiegen", label: "Mein Beitrag ist gestiegen" },
      { id: "leistungen", label: "Ich hätte gern andere Leistungen" },
      { id: "alter", label: "Wie hoch mein Beitrag im Alter wird" },
      { id: "passt", label: "Ob mein Tarif noch zu mir passt" },
    ],
  },
  {
    id: "kinder",
    titel: "Haben Sie Kinder oder möchten Sie welche?",
    optionen: [
      { id: "ja", label: "Ja, ich habe Kinder" },
      { id: "geplant", label: "Noch nicht, aber ich möchte welche" },
      { id: "nein", label: "Nein" },
      { id: "keineAngabe", label: "Möchte ich nicht angeben" },
    ],
  },
  {
    id: "alter",
    titel: "Wie alt sind Sie?",
    hinweis: "Das Alter spielt beim Beitrag und bei einer möglichen Rückkehr in die gesetzliche Krankenversicherung eine Rolle.",
    optionen: [
      { id: "u35", label: "Unter 35" },
      { id: "35-44", label: "35 bis 44" },
      { id: "45-54", label: "45 bis 54" },
      { id: "ab55", label: "55 oder älter" },
    ],
  },
];

/* ------------------------------------------------------------------ Gemeinsame Texte */

/** Erklärung beim ersten Vorkommen im Ergebnis, als eigener Satz direkt nach dem Begriff */
const GRENZE_SATZ = "Das ist die Einkommensgrenze, ab der Angestellte nicht mehr gesetzlich versichert sein müssen.";

const VZ_QUELLE = {
  label: "Verbraucherzentrale: Private Krankenversicherung, nicht für jeden sinnvoll",
  url: "https://www.verbraucherzentrale.de/wissen/gesundheit-pflege/krankenversicherung/private-krankenversicherung-nicht-fuer-jeden-sinnvoll-13884",
};

const DAFUER_ALLGEMEIN: readonly Zeile[] = [
  "Ihr Beitrag hängt nicht von Ihrem Einkommen ab, sondern unter anderem von Ihrem Alter und Ihrer Gesundheit beim Einstieg, vom Tarif und vom Selbstbehalt.",
  "Leistungen und Selbstbehalt stehen im Vertrag. Sie können sie passend zu Ihrem Bedarf wählen.",
  {
    text: "Für Alleinstehende und kinderlose Ehepaare, bei denen beide berufstätig sind, kann die PKV nach Einschätzung der Verbraucherzentrale finanziell sinnvoll sein.",
    wenn: { kinder: ["nein"] },
    quelle: VZ_QUELLE,
    fuerAndreas: "Quelle geprüft am 27.12.2026 (Stand der Seite 17.09.2026): „Alleinstehende und kinderlose Eheleute, die beide berufstätig sind“.",
  },
];

const BEITRAG_STEIGT = "Ihr Beitrag kann mit den Jahren steigen.";

const DAGEGEN_ALLGEMEIN: readonly Zeile[] = [
  `${BEITRAG_STEIGT} Im Ruhestand richtet er sich nicht nach der Höhe Ihrer Rente.`,
  "Zurück in die gesetzliche Krankenversicherung geht es oft nur schwer oder gar nicht.",
  {
    // Bei Kindern steht der Hinweis schon in einem eigenen Punkt („Kinder in der PKV“ bzw. „Ehepartner und Kinder“): nur einmal zeigen
    text: "Kinder und Partner ohne eigenes Einkommen sind in der PKV nicht beitragsfrei mitversichert. Wer privat versichert wird, braucht einen eigenen Vertrag.",
    wenn: [{ kinder: ["nein", "keineAngabe"] }, { beruf: ["studium", "nichtBerufstaetig"] }],
  },
  "Bei Vorerkrankungen kann es Zuschläge oder Ausschlüsse geben, oder der Antrag wird abgelehnt.",
];

const LANGFRISTIG: Punkt = {
  titel: "Eine Entscheidung für viele Jahre",
  text: "Den Wechsel in die PKV können Sie oft nicht rückgängig machen. Prüfen Sie, ob Sie den Beitrag auch in der Elternzeit, in Teilzeit und im Ruhestand gut zahlen können.",
  weil: "Das betrifft alle, die über einen Wechsel in die PKV nachdenken.",
};

const IN_DER_REGEL_HINWEIS = "„in der Regel“: Ausnahmen bitte prüfen, z. B. Versicherungspflicht über die Künstlersozialkasse.";

/** Wird bei jedem Ergebnis gezeigt. */
export const GESUNDHEIT = {
  titel: "Fragen zur Gesundheit",
  text: "Wenn Sie einen Antrag stellen, fragt der Versicherer nach Ihrer Gesundheit. Diese Fragen müssen Sie vollständig und ehrlich beantworten. Im PKV-Check fragen wir nicht nach Ihrer Gesundheit.",
  link: { text: "Anonyme Risikovoranfrage: Ablauf, Nutzen und Grenzen", href: "/wissen/anonyme-risikovoranfrage" },
} as const;

export const ABSCHLUSS = "Der PKV-Check ist eine allgemeine Orientierung und ersetzt keine persönliche Beratung.";

export const TERMIN = {
  text: "Persönliches Erstgespräch mit Andreas Tonn buchen",
  href: "/termin",
  /** Für Ergebnisse ohne hervorgehobenen Termin */
  leise: "Wenn Sie trotzdem Fragen haben, können Sie gern ein Gespräch vereinbaren.",
} as const;

/* ------------------------------------------------------------------ Ergebnisse (erstes passendes gilt) */

export const ERGEBNISSE: readonly Ergebnis[] = [
  {
    id: "unterGrenze",
    wenn: { beruf: ["angestellt"], einkommen: ["nein"] },
    titel: "Sie sind angestellt und verdienen unter der Grenze: Das bedeutet es für Sie",
    einleitung: `Ihr Einkommen liegt unter der Versicherungspflichtgrenze. ${GRENZE_SATZ} Eine private Vollversicherung ist für Sie deshalb zurzeit in der Regel nicht möglich. Sie bleiben gesetzlich versichert.`,
    punkte: [
      {
        titel: "Die Grenze ändert sich jedes Jahr",
        text: `${grenzeAb} liegt sie bei ${grenzeText}. Sie wird jedes Jahr zum 1. Januar angepasst.`,
        weil: "Sie haben angegeben, dass Sie unter der Grenze verdienen.",
      },
      {
        titel: "Wenn Ihr Einkommen steigt",
        text: "Liegt Ihr regelmäßiges Jahreseinkommen später über der Grenze und voraussichtlich auch über der Grenze des nächsten Jahres, ist ein Wechsel meist zum Jahreswechsel möglich. Dann lohnt sich ein neuer Blick.",
        weil: "Sie sind angestellt und verdienen zurzeit unter der Grenze.",
      },
      {
        titel: "Wenn sich Ihr Beruf ändert",
        text: "Machen Sie sich selbstständig oder werden Sie verbeamtet, gelten andere Regeln. Für Selbstständige und Beamte gilt diese Grenze nicht.",
        weil: "Sie sind angestellt und verdienen zurzeit unter der Grenze.",
      },
    ],
    fragen: [
      "Wie entwickelt sich mein regelmäßiges Einkommen in den nächsten Jahren?",
      "Ändert sich mein Beruf bald, zum Beispiel durch Selbstständigkeit oder Verbeamtung?",
      "Welche Leistungen meiner gesetzlichen Krankenversicherung sind mir besonders wichtig?",
    ],
    dafuer: [],
    dagegen: [],
    link: { text: "PKV für Angestellte: Wechsel, Grenze und Zuschuss", href: "/private-krankenversicherung/angestellte" },
    terminHervorheben: false,
    fuerAndreas: "Bewusst keine Werbung für Zusatzversicherungen und keine große Terminschaltfläche (Vorgabe: nicht zum Termin drängen).",
  },
  {
    id: "bestand",
    wenn: { versichert: ["privat"] },
    titel: "Sie sind schon privat versichert: Darauf kommt es jetzt an",
    einleitung: "Sie brauchen meist keinen neuen Vertrag. Oft lohnt sich zuerst ein Blick auf die anderen Tarife Ihres eigenen Versicherers.",
    punkte: [
      {
        titel: "Tarifwechsel bei Ihrem Versicherer (§ 204 VVG)",
        text: "Sie können verlangen, in einen anderen Tarif Ihres Versicherers mit gleichartigem Schutz zu wechseln. Was Sie sich schon aufgebaut haben, auch die Alterungsrückstellungen, bleibt dabei erhalten.",
        weil: "Sie haben angegeben, dass Sie privat versichert sind.",
      },
      {
        titel: "Nicht vorschnell kündigen",
        text: "Bei einem neuen Versicherer werden die Gesundheitsfragen neu gestellt, und Alterungsrückstellungen gehen ganz oder teilweise verloren. Kündigen Sie erst, wenn der neue Schutz sicher zugesagt ist.",
        weil: "Sie haben angegeben, dass Sie privat versichert sind.",
      },
      {
        titel: "Wenn Ihr Beitrag gestiegen ist",
        text: "Ein anderer Tarif, ein höherer Selbstbehalt oder andere Leistungen können den Beitrag senken. Jede dieser Änderungen hat aber Folgen für Ihren Schutz.",
        weil: "Sie haben angegeben, dass Ihr Beitrag gestiegen ist.",
        wenn: { klaeren: ["gestiegen"] },
      },
      {
        titel: "Wenn Sie andere Leistungen möchten",
        text: "Schauen Sie, was Ihr Tarif heute enthält und was Ihnen fehlt. Für zusätzliche Leistungen in einem neuen Tarif kann der Versicherer eine Gesundheitsprüfung verlangen.",
        weil: "Sie haben angegeben, dass Sie gern andere Leistungen hätten.",
        wenn: { klaeren: ["leistungen"] },
      },
      {
        titel: "Ihr Beitrag im Alter",
        text: "Im Ruhestand richtet sich Ihr Beitrag nicht nach der Höhe Ihrer Rente. Fragen Sie, wie Sie ihn im Alter entlasten können, und legen Sie Rücklagen an.",
        weil: "Sie haben angegeben, dass Sie wissen möchten, wie hoch Ihr Beitrag im Alter wird.",
        wenn: { klaeren: ["alter"], beruf: ["angestellt", "selbststaendig", "studium", "nichtBerufstaetig"] },
      },
      {
        titel: "Ihr Beitrag im Alter",
        text: "Im Ruhestand richtet sich Ihr Beitrag nicht nach der Höhe Ihrer Pension. Fragen Sie, wie Sie ihn im Alter entlasten können, und legen Sie Rücklagen an.",
        weil: "Sie haben angegeben, dass Sie wissen möchten, wie hoch Ihr Beitrag im Alter wird.",
        wenn: { klaeren: ["alter"], beruf: ["verbeamtet", "anwaerter"] },
      },
      {
        titel: "Passt Ihr Tarif noch zu Ihnen?",
        text: "Prüfen Sie, ob Leistungen, Selbstbehalt und Beitrag noch zu Ihrem Leben passen, etwa nach einem Jobwechsel oder mit Kindern. Ein Tarifwechsel bei Ihrem Versicherer ist oft der erste Schritt.",
        weil: "Sie haben angegeben, dass Sie wissen möchten, ob Ihr Tarif noch zu Ihnen passt.",
        wenn: { klaeren: ["passt"] },
      },
      {
        titel: "Was die neue Grenze ab 2027 für Sie bedeutet",
        text: `Für Angestellte, die am ${besondereGrenzeBestand.stichtag} wegen ihres Einkommens versicherungsfrei und schon privat versichert waren, gilt ${besondereGrenzeBestand.jahr} eine niedrigere Grenze: ${besondereGrenzeJahr} im Jahr statt ${grenzeJahr}. Wer schon seit Ende 2002 privat versichert ist, für den kann eine andere Grenze gelten. Lassen Sie prüfen, ob das auf Sie zutrifft, zum Beispiel wenn sich Ihr Gehalt ändert.`,
        weil: "Sie haben angegeben, dass Sie angestellt und privat versichert sind.",
        wenn: { beruf: ["angestellt"] },
        fuerAndreas:
          `${besondereGrenzeBestand.pruefhinweis} Quelle: ${besondereGrenzeBestand.quelle.url}`,
      },
      {
        titel: "Ihr Tarif und Ihr Beihilfesatz",
        text: "Ihr Tarif sollte genau zu Ihrem Beihilfesatz passen. Ändert sich der Satz, zum Beispiel durch Kinder oder später im Ruhestand, sollte auch der Tarif angepasst werden.",
        weil: "Sie haben angegeben, dass Sie verbeamtet oder in der Anwärterzeit und privat versichert sind.",
        wenn: { beruf: ["verbeamtet", "anwaerter"] },
        fuerAndreas: "Bitte prüfen, ob die Aussage zur Änderung des Beihilfesatzes so allgemein passt.",
      },
    ],
    reserve: [
      {
        titel: "Unterlagen bereitlegen",
        text: "Für die Prüfung helfen Ihr Versicherungsschein, die Tarifbedingungen und die letzten Schreiben zu Beitragserhöhungen.",
        weil: "Das hilft bei jeder Prüfung des eigenen Tarifs.",
      },
    ],
    fragen: [
      "Welche anderen Tarife meines Versicherers kommen für mich infrage?",
      "Welche Leistungen würde ich bei einem Tarifwechsel gewinnen oder verlieren?",
      "Wie entwickelt sich mein Beitrag im Ruhestand, und wie kann ich ihn entlasten?",
      "Was würde eine Kündigung für meine Alterungsrückstellungen bedeuten?",
    ],
    dafuer: [
      "Beim Tarifwechsel bei Ihrem Versicherer bleiben Ihre Rechte und Alterungsrückstellungen erhalten.",
      "Für gleichartige Leistungen brauchen Sie beim Tarifwechsel in der Regel keine neue Gesundheitsprüfung.",
    ],
    dagegen: [
      "Ein Tarif mit weniger Leistungen senkt den Beitrag, kann Ihnen aber später fehlen.",
      "Für zusätzliche Leistungen kann der Versicherer eine Gesundheitsprüfung, einen Zuschlag oder einen Ausschluss verlangen.",
      "Mit einem höheren Selbstbehalt zahlen Sie mehr Kosten selbst.",
    ],
    link: { text: "PKV-Tarifwechsel nach § 204 VVG: Möglichkeiten", href: "/wissen/tarifwechsel-pkv" },
    terminHervorheben: true,
  },
  {
    id: "angestellt",
    wenn: { beruf: ["angestellt"] },
    titel: "Sie sind angestellt und verdienen über der Grenze: Darauf kommt es jetzt an",
    titelVarianten: [
      { wenn: { einkommen: ["unsicher"] }, titel: "Sie sind angestellt und nicht sicher, ob Sie über der Grenze liegen: Das sollten Sie zuerst klären" },
    ],
    einleitung: `Ihr Einkommen liegt über der Versicherungspflichtgrenze. ${GRENZE_SATZ} Sie können deshalb zwischen gesetzlicher und privater Krankenversicherung wählen. Ob die PKV zu Ihnen passt, hängt aber nicht nur vom ersten Beitrag ab.`,
    einleitungVarianten: [
      {
        wenn: { einkommen: ["unsicher"] },
        text: `Ob Sie wählen können, hängt von der Versicherungspflichtgrenze ab. ${GRENZE_SATZ} Klären Sie zuerst, ob Sie darüber liegen. Ob die PKV zu Ihnen passt, hängt aber nicht nur vom ersten Beitrag ab.`,
      },
    ],
    punkte: [
      {
        titel: "Es zählt Ihr regelmäßiges Jahreseinkommen",
        text: `Entscheidend ist Ihr regelmäßiges Jahreseinkommen, nicht ein einzelnes Monatsgehalt. Es muss über der Grenze liegen und voraussichtlich auch über der Grenze des nächsten Jahres. ${grenzeAb} liegt sie bei ${grenzeText}. Wechseln können Sie deshalb meist zum Jahreswechsel.`,
        weil: "Sie haben angegeben, dass Sie über der Grenze verdienen.",
        wenn: { einkommen: ["ja"] },
      },
      {
        titel: "Erst die Grenze prüfen",
        text: `${grenzeAb} liegt die Grenze bei ${grenzeText}. Entscheidend ist Ihr regelmäßiges Jahreseinkommen. Welche Teile Ihres Gehalts dazu zählen, hängt von Ihrem Arbeitsvertrag ab.`,
        weil: "Sie haben angegeben, dass Sie knapp an der Grenze liegen oder nicht sicher sind.",
        wenn: { einkommen: ["unsicher"] },
      },
      {
        titel: "Der Zuschuss Ihres Arbeitgebers",
        text: "Ihr Arbeitgeber zahlt einen Zuschuss zum Beitrag, höchstens die Hälfte Ihres tatsächlichen Beitrags und höchstens bis zum gesetzlichen Höchstbetrag. Dafür muss der Tarif die gesetzlichen Anforderungen erfüllen (§ 257 SGB V).",
        weil: "Sie haben angegeben, dass Sie angestellt sind.",
      },
    ],
    reserve: [LANGFRISTIG],
    fragen: [
      "Liege ich mit meinem regelmäßigen Einkommen auch nächstes Jahr sicher über der Grenze?",
      "Wie viel vom Beitrag bleibt nach dem Arbeitgeberzuschuss bei mir?",
      "Erfüllt der Tarif die Voraussetzungen für den Arbeitgeberzuschuss?",
      "Was passiert mit dem Beitrag in der Elternzeit, in Teilzeit oder bei einem Jobwechsel?",
    ],
    dafuer: DAFUER_ALLGEMEIN,
    dagegen: DAGEGEN_ALLGEMEIN,
    link: { text: "PKV für Angestellte: Wechsel, Grenze und Zuschuss", href: "/private-krankenversicherung/angestellte" },
    terminHervorheben: true,
  },
  {
    id: "selbststaendig",
    wenn: { beruf: ["selbststaendig"] },
    titel: "Sie sind selbstständig: Darauf kommt es jetzt an",
    einleitung:
      "Für Selbstständige gilt keine Einkommensgrenze. Sie können in der Regel zwischen gesetzlicher und privater Krankenversicherung wählen. Wichtig ist, dass Sie den Beitrag auch in schwachen Zeiten zahlen können.",
    punkte: [
      {
        titel: "Fester Beitrag, schwankende Einnahmen",
        text: "In der PKV hängt der Beitrag nicht von Ihren Einnahmen ab. Er bleibt auch in schwachen Monaten gleich. Planen Sie so, dass Sie ihn auch in einem schlechten Jahr zahlen können.",
        weil: "Sie haben angegeben, dass Ihre Einnahmen stark schwanken oder Sie gerade erst anfangen.",
        wenn: { einnahmen: ["schwankend", "anfang"] },
      },
      {
        titel: "Auf viele Jahre planen",
        text: "Auch bei gleichmäßigen Einnahmen sollten Sie den Beitrag langfristig zahlen können, auch wenn die Einnahmen im Alter sinken.",
        weil: "Sie haben angegeben, dass Ihre Einnahmen ziemlich gleichmäßig sind.",
        wenn: { einnahmen: ["gleichmaessig"] },
      },
      {
        titel: "Erst klären, wie Sie heute versichert sind",
        text: "Klären Sie, wie Sie heute versichert sind und welche Leistungen Sie haben. Davon hängt ab, welche Schritte überhaupt infrage kommen.",
        weil: "Sie haben angegeben, dass Sie anders versichert sind oder nicht sicher sind.",
        wenn: { versichert: ["anders"] },
      },
      {
        titel: "Rücklagen und Selbstbehalt",
        text: "Ein höherer Selbstbehalt senkt den Beitrag. Dafür zahlen Sie einen Teil der Kosten selbst und brauchen Rücklagen.",
        weil: "Sie haben angegeben, dass Sie selbstständig sind.",
      },
      {
        titel: "Krankentagegeld",
        text: "Wenn Sie krank sind, fehlen Ihnen Einnahmen. Krankentagegeld kann diese Lücke schließen. Höhe und Beginn sollten zu Ihren Einnahmen und Rücklagen passen.",
        weil: "Als Selbstständige oder Selbstständiger bekommen Sie keine Lohnfortzahlung, wenn Sie krank sind.",
      },
    ],
    fragen: [
      "Welchen Beitrag kann ich auch in einem schwachen Jahr sicher zahlen?",
      "Welcher Selbstbehalt passt zu meinen Rücklagen?",
      "Ab welchem Tag und in welcher Höhe brauche ich Krankentagegeld?",
      "Was passiert mit meinem Schutz, wenn ich später wieder angestellt bin?",
    ],
    dafuer: DAFUER_ALLGEMEIN,
    dagegen: DAGEGEN_ALLGEMEIN,
    link: { text: "PKV für Selbstständige und Freiberufler", href: "/private-krankenversicherung/selbststaendige" },
    terminHervorheben: true,
    fuerAndreas: IN_DER_REGEL_HINWEIS,
  },
  {
    id: "beamte",
    wenn: { beruf: ["verbeamtet", "anwaerter"] },
    titel: "Sie sind verbeamtet: Darauf kommt es jetzt an",
    titelVarianten: [{ wenn: { beruf: ["anwaerter"] }, titel: "Sie sind Anwärter/in oder im Referendariat: Darauf kommt es jetzt an" }],
    einleitung: "Die Beihilfe Ihres Dienstherrn übernimmt einen Teil Ihrer Krankheitskosten. Privat versichern müssen Sie in der Regel nur den Rest.",
    einleitungVarianten: [
      {
        wenn: { beihilfe: ["unsicher"] },
        text: "Beamtinnen und Beamte bekommen meist Beihilfe: Der Dienstherr übernimmt dann einen Teil der Krankheitskosten. Klären Sie zuerst, ob und in welcher Höhe das für Sie gilt.",
      },
      {
        wenn: { beihilfe: ["nein"] },
        text: "Für Beamtinnen und Beamte gelten bei der Krankenversicherung eigene Regeln. Wenn für Sie Heilfürsorge oder eine andere Regelung gilt, klären Sie zuerst, was Ihr Dienstherr genau übernimmt.",
      },
    ],
    punkte: [
      {
        titel: "Beihilfe und Restkostentarif",
        text: "Die Beihilfe zahlt einen festen Anteil Ihrer Krankheitskosten. Den Rest deckt ein Restkostentarif ab. Das ist ein PKV-Tarif, der genau den Teil zahlt, den die Beihilfe nicht übernimmt. Er sollte genau zu Ihrem Beihilfesatz passen.",
        weil: "Sie haben angegeben, dass Sie Beihilfe bekommen.",
        wenn: { beihilfe: ["ja"] },
      },
      {
        titel: "Erst die Beihilfe klären",
        text: "Fragen Sie Ihre Beihilfestelle nach Ihrem Beihilfesatz. Erst dann lässt sich sagen, welchen Teil Sie privat versichern müssen.",
        weil: "Sie haben angegeben, dass Sie nicht sicher sind, ob Sie Beihilfe bekommen.",
        wenn: { beihilfe: ["unsicher"] },
      },
      {
        titel: "Heilfürsorge oder andere Regelung",
        text: "Fragen Sie Ihren Dienstherrn, was die Heilfürsorge oder Ihre Regelung genau übernimmt. Davon hängt ab, welche Absicherung Sie zusätzlich brauchen.",
        weil: "Sie haben angegeben, dass für Sie Heilfürsorge oder eine andere Regelung gilt.",
        wenn: { beihilfe: ["nein"] },
        fuerAndreas: "Bitte prüfen, ob der Hinweis auf Heilfürsorge (z. B. Polizei, Bundeswehr, Feuerwehr) so passt.",
      },
      {
        titel: "Anwärterzeit und Referendariat",
        text: "Für Anwärter/innen und Referendare gibt es oft eigene Tarife. Wichtig ist, was gilt, wenn Sie danach auf Probe oder auf Lebenszeit verbeamtet werden.",
        weil: "Sie haben angegeben, dass Sie Anwärter/in oder im Referendariat sind.",
        wenn: { beruf: ["anwaerter"] },
      },
      {
        titel: "Ehepartner und Kinder",
        text: "Für Ehe- oder Lebenspartner und Kinder gelten bei der Beihilfe oft andere Sätze. Sie sind in der PKV nicht beitragsfrei mitversichert: Wer privat versichert wird, braucht einen eigenen, passenden Tarif.",
        weil: "Sie haben angegeben, dass Sie Kinder haben oder möchten.",
        wenn: { kinder: ["ja", "geplant"] },
      },
    ],
    reserve: [
      {
        titel: "Auch an den Ruhestand denken",
        text: "Sie sollten den Beitrag auch im Ruhestand gut zahlen können. Mit der Pensionierung ändert sich oft auch der Beihilfesatz.",
        weil: "Das betrifft alle Beamtinnen und Beamten.",
        fuerAndreas: "Bitte prüfen, ob die Aussage zum Beihilfesatz im Ruhestand so allgemein passt.",
      },
      LANGFRISTIG,
    ],
    fragen: [
      { text: "Welchen Beihilfesatz habe ich, und wie ändert er sich mit Kindern?", wenn: { beihilfe: ["ja", "unsicher"] } },
      { text: "Passt der Tarif genau zu meinem Beihilfesatz?", wenn: { beihilfe: ["ja", "unsicher"] } },
      {
        text: "Was übernimmt die Heilfürsorge oder meine Regelung, und welche Absicherung brauche ich zusätzlich?",
        wenn: { beihilfe: ["nein"] },
        fuerAndreas: "Neu für Heilfürsorge statt der Fragen zum Beihilfesatz: bitte prüfen.",
      },
      {
        text: "Was gilt für mich, wenn die Heilfürsorge endet, zum Beispiel im Ruhestand?",
        wenn: { beihilfe: ["nein"] },
        fuerAndreas: "Neu für Heilfürsorge: bitte prüfen, ob der Hinweis auf das Ende der Heilfürsorge (z. B. Ruhestand) so passt.",
      },
      { text: "Was gilt, wenn ich nach der Anwärterzeit verbeamtet werde?", wenn: { beruf: ["anwaerter"] } },
      {
        text: "Kommt für mich auch die gesetzliche Krankenversicherung infrage, und gibt es bei meinem Dienstherrn eine pauschale Beihilfe?",
        fuerAndreas: "Pauschale Beihilfe gibt es nur in einigen Bundesländern und beim Bund nicht überall: bitte prüfen, ob die Frage so bleiben soll.",
      },
      // höchstens 5 Fragen: diese fällt als letzte weg
      { text: "Wie sind mein Ehepartner und meine Kinder abgesichert?", wenn: { kinder: ["ja", "geplant"] } },
    ],
    dafuer: [
      { text: "Mit Beihilfe müssen Sie nur den Rest der Kosten privat versichern.", wenn: { beihilfe: ["ja", "unsicher"] } },
      ...DAFUER_ALLGEMEIN.slice(0, 2),
    ],
    dagegen: [`${BEITRAG_STEIGT} Im Ruhestand richtet er sich nicht nach der Höhe Ihrer Pension.`, ...DAGEGEN_ALLGEMEIN.slice(1)],
    link: { text: "PKV für Beamte: Beihilfe, Restkostenversicherung und Familie", href: "/private-krankenversicherung/beamte" },
    terminHervorheben: true,
  },
  {
    id: "sonstige",
    wenn: { beruf: ["studium", "nichtBerufstaetig"] },
    titel: "Ihre Situation ist noch offen: Das sollten Sie im Blick behalten",
    titelVarianten: [{ wenn: { beruf: ["studium"] }, titel: "Sie studieren: Das sollten Sie jetzt und später klären" }],
    einleitung: "Welche Krankenversicherung für Sie infrage kommt, hängt vor allem davon ab, was beruflich als Nächstes kommt.",
    punkte: [
      {
        titel: "Versichert im Studium",
        text: "Im Studium sind Sie meist gesetzlich versichert, oft über die Familie oder in der studentischen Versicherung. Wer zu Studienbeginn auf die studentische Pflichtversicherung verzichtet und sich privat versichert, bleibt bis zum Ende des Studiums daran gebunden.",
        weil: "Sie haben angegeben, dass Sie studieren.",
        wenn: { beruf: ["studium"] },
        fuerAndreas: "Bitte fachlich prüfen (Verzicht auf die Versicherungspflicht zu Studienbeginn, § 8 Abs. 1 Nr. 5 SGB V).",
      },
      {
        titel: "Zurzeit nicht berufstätig",
        text: "Wie Sie versichert sind, hängt davon ab, wie Sie bisher versichert waren und ob Sie Leistungen bekommen. Ein Wechsel in die PKV ist jetzt meist nicht das erste Thema.",
        weil: "Sie haben angegeben, dass Sie zurzeit nicht berufstätig sind.",
        wenn: { beruf: ["nichtBerufstaetig"] },
      },
      {
        titel: "Als Nächstes eine Anstellung",
        text: `Als Angestellte oder Angestellter kommt es auf die Versicherungspflichtgrenze an. ${GRENZE_SATZ} ${grenzeAb} liegt sie bei ${grenzeText}.`,
        weil: "Sie haben angegeben, dass als Nächstes eine Anstellung kommt.",
        wenn: { naechstes: ["anstellung"] },
      },
      {
        titel: "Als Nächstes eine Selbstständigkeit",
        text: "Als Selbstständige oder Selbstständiger können Sie in der Regel zwischen gesetzlicher und privater Krankenversicherung wählen. Wichtig sind dann der Beitrag bei schwankenden Einnahmen, Rücklagen und Krankentagegeld.",
        weil: "Sie haben angegeben, dass als Nächstes eine Selbstständigkeit kommt.",
        wenn: { naechstes: ["selbststaendigkeit"] },
        fuerAndreas: IN_DER_REGEL_HINWEIS,
      },
      {
        titel: "Als Nächstes eine Verbeamtung",
        text: "Als Beamtin oder Beamter bekommen Sie in der Regel Beihilfe. Dann brauchen Sie einen Tarif, der den Rest der Kosten abdeckt.",
        weil: "Sie haben angegeben, dass als Nächstes eine Verbeamtung kommt.",
        wenn: { naechstes: ["verbeamtung"] },
      },
      {
        titel: "Der nächste Schritt entscheidet",
        text: "Ob eine Anstellung, eine Selbstständigkeit oder eine Verbeamtung kommt, bestimmt, welche Regeln für Sie gelten. Klären Sie das zuerst.",
        weil: "Sie haben angegeben, dass noch offen ist, was als Nächstes kommt.",
        wenn: { naechstes: ["offen"] },
      },
    ],
    reserve: [
      {
        titel: "Rechtzeitig planen",
        text: "Für einen Wechsel der Krankenversicherung gibt es Fristen und Stichtage. Klären Sie Ihre Möglichkeiten, bevor sich Ihre Situation ändert.",
        weil: "Sie haben angegeben, dass Sie studieren oder zurzeit nicht berufstätig sind.",
      },
      LANGFRISTIG,
    ],
    fragen: [
      "Was kommt beruflich als Nächstes, und ab wann?",
      "Wie bin ich bis dahin versichert?",
      "Welche Entscheidung muss ich wann treffen?",
    ],
    // im Studium und ohne Berufstätigkeit keine Vorteile der PKV
    dafuer: [],
    dagegen: DAGEGEN_ALLGEMEIN,
    link: { text: "Private Krankenversicherung: Überblick", href: "/private-krankenversicherung" },
    terminHervorheben: true,
    terminLeiseWenn: { beruf: ["nichtBerufstaetig"] },
  },
];

/* ------------------------------------------------------------------ Zusätzliche Punkte (nach den Punkten des Ergebnisses; höchstens 5 Punkte insgesamt) */

export const BAUSTEINE: readonly Punkt[] = [
  // zuerst: bei mehr als 5 Punkten fällt eher der Grund für den Check weg als der Hinweis zu Kindern
  {
    titel: "Kinder in der PKV",
    text: "Kinder und Partner ohne eigenes Einkommen sind in der PKV nicht beitragsfrei mitversichert. Wird ein Kind privat versichert, braucht es einen eigenen Vertrag mit eigenem Beitrag. In der gesetzlichen Krankenversicherung können Kinder unter bestimmten Voraussetzungen ohne eigenen Beitrag familienversichert sein.",
    weil: "Sie haben angegeben, dass Sie Kinder haben oder möchten.",
    // Beamte: steht schon in „Ehepartner und Kinder“; Studium/nicht berufstätig: steht in den Risiken
    wenn: [
      { kinder: ["ja", "geplant"], beruf: ["angestellt", "selbststaendig"] },
      { kinder: ["ja", "geplant"], versichert: ["privat"] },
    ],
  },
  {
    titel: "Wenn Ihnen Ihr Beitrag hoch vorkommt",
    text: "Versprechen Sie sich von der PKV keine sichere Ersparnis. Schauen Sie nicht nur auf den ersten Beitrag, sondern auch auf Leistungen, Selbstbehalt, Ihre Familie und den Beitrag im Alter.",
    weil: "Sie haben angegeben, dass Ihnen Ihr jetziger Beitrag hoch vorkommt.",
    wenn: { warum: ["beitragHoch"] },
  },
  {
    titel: "Bessere Leistungen: Es zählt, was im Vertrag steht",
    text: "In der PKV stehen die Leistungen im Vertrag. Schauen Sie deshalb genau in die Bedingungen des Tarifs, nicht nur auf seinen Namen.",
    weil: "Sie haben angegeben, dass Sie sich bessere Leistungen wünschen.",
    wenn: { warum: ["leistungen"] },
  },
  {
    titel: "Erst den neuen Status klären",
    text: "Klären Sie zuerst, welcher berufliche Status für Sie gilt und ab welchem Tag. Erst danach sollten Sie Ihre Krankenversicherung ändern.",
    weil: "Sie haben angegeben, dass sich Ihre berufliche Situation ändert.",
    wenn: { warum: ["situation"] },
  },
];

/* ------------------------------------------------------------------ Warnungen (gut sichtbar über den Punkten) */

export const WARNUNGEN: readonly Warnung[] = [
  {
    id: "ab55",
    wenn: { alter: ["ab55"] },
    nichtBei: ["unterGrenze", "bestand"],
    titel: "Ab 55 ist eine Rückkehr in die GKV meist nicht mehr möglich",
    text: "Wer mit 55 Jahren oder älter privat versichert ist, kann in der Regel nicht mehr in die gesetzliche Krankenversicherung zurück (§ 6 Abs. 3a SGB V). Eine Entscheidung für die PKV gilt dann meist dauerhaft.",
  },
  {
    id: "ab55Bestand",
    wenn: { alter: ["ab55"] },
    nurBei: ["bestand"],
    titel: "Ab 55 ist eine Rückkehr in die GKV meist nicht mehr möglich",
    text: "Wer mit 55 Jahren oder älter privat versichert ist, kann in der Regel nicht mehr in die gesetzliche Krankenversicherung zurück (§ 6 Abs. 3a SGB V).",
  },
];

/* ------------------------------------------------------------------ Startseite */

export const START = {
  titel: "Passt die private Krankenversicherung zu Ihrer Lebenssituation?",
  text: "Der PKV-Check zeigt Ihnen in etwa zwei Minuten, welche Punkte in Ihrer Situation wichtig sind und welche Fragen Sie vor einer Entscheidung klären sollten.",
  knopf: "PKV-Check starten",
  unterKnopf: "Unverbindlich · Etwa 2 Minuten · Ergebnis ohne Kontaktdaten",
  datenhinweis: "Ihre Antworten bleiben in Ihrem Browser. Wir speichern und senden sie nicht.",
} as const;

export const MAX_PUNKTE = 5;
export const MAX_FRAGEN = 5;
