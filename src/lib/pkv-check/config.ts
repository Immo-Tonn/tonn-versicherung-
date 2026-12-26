/**
 * PKV-Check: Fragen, Verzweigungen und Ergebnistexte.
 *
 * So liest man diese Datei:
 *  - FRAGEN: in dieser Reihenfolge gestellt. „wenn“ = die Frage kommt nur, wenn die genannten Antworten gegeben wurden.
 *    Mehrere Bedingungen in [ … ] bedeuten „eine davon reicht“. „endetBei“ = nach dieser Antwort kommt sofort das Ergebnis.
 *  - ERGEBNISSE: das erste Ergebnis, dessen „wenn“ passt, wird gezeigt.
 *  - BAUSTEINE: zusätzliche Punkte, die zu jedem Ergebnis kommen können (Familie, Wichtigstes).
 *  - „fuerAndreas“ wird nie angezeigt: Hinweise zum Prüfen.
 *
 * Die Antworten werden nur im Browser gehalten und nirgends gespeichert oder gesendet.
 * Keine Fragen zur Gesundheit, kein genaues Einkommen, kein Geburtsdatum.
 */
import { grenzeAb, grenzeText } from "./rechengroessen.ts";

/* ------------------------------------------------------------------ Typen */

export type FrageId =
  | "status"
  | "alter"
  | "einkommen"
  | "versichertJetzt"
  | "einkommenVerlauf"
  | "beamtenstatus"
  | "beihilfe"
  | "taetigkeit"
  | "sorge"
  | "situation"
  | "familie"
  | "wichtig";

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
  /** optional abweichender Titel, z. B. bei „Weiß ich nicht“ */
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

const WEISS_NICHT: Option = { id: "weissNicht", label: "Weiß ich nicht" };

export const FRAGEN: readonly Frage[] = [
  {
    id: "status",
    titel: "Wie sind Sie zurzeit beruflich tätig oder versichert?",
    optionen: [
      { id: "angestellt", label: "Angestellt" },
      { id: "selbststaendig", label: "Selbstständig oder freiberuflich" },
      { id: "beamte", label: "Beamtin, Beamter oder Anwärter" },
      { id: "privat", label: "Bereits privat versichert", hinweis: "Sie haben heute schon eine private Krankenvollversicherung." },
      { id: "sonstige", label: "Etwas anderes oder noch offen", hinweis: "Zum Beispiel Studium, ohne Beschäftigung oder ein Wechsel steht bevor." },
    ],
  },
  {
    id: "alter",
    titel: "Wie alt sind Sie?",
    hinweis: "Wir fragen nur nach der Altersgruppe.",
    optionen: [
      { id: "u35", label: "Unter 35" },
      { id: "35-44", label: "35 bis 44" },
      { id: "45-54", label: "45 bis 54" },
      { id: "ab55", label: "55 oder älter" },
    ],
  },
  {
    id: "einkommen",
    wenn: { status: ["angestellt"] },
    titel: "Liegt Ihr regelmäßiges Jahresbruttoeinkommen über der Versicherungspflichtgrenze?",
    hinweis: `${grenzeAb} liegt sie bei ${grenzeText}. Ihr genaues Einkommen fragen wir nicht ab.`,
    optionen: [{ id: "ueber", label: "Ja, darüber" }, { id: "unter", label: "Nein, darunter" }, WEISS_NICHT],
    endetBei: ["unter"],
  },
  {
    id: "versichertJetzt",
    wenn: { status: ["selbststaendig"] },
    titel: "Wie sind Sie zurzeit krankenversichert?",
    optionen: [{ id: "gesetzlich", label: "Gesetzlich" }, { id: "privat", label: "Privat" }, WEISS_NICHT],
  },
  {
    id: "einkommenVerlauf",
    wenn: { status: ["selbststaendig"], versichertJetzt: ["gesetzlich", "weissNicht"] },
    titel: "Wie verläuft Ihr Einkommen?",
    optionen: [
      { id: "gleichmaessig", label: "Eher gleichmäßig" },
      { id: "schwankend", label: "Es schwankt deutlich" },
      { id: "gruendung", label: "Ich bin in der Gründungsphase" },
      WEISS_NICHT,
    ],
  },
  {
    id: "beamtenstatus",
    wenn: { status: ["beamte"] },
    titel: "Welchen Status haben Sie?",
    optionen: [
      { id: "verbeamtet", label: "Beamtin oder Beamter auf Probe oder auf Lebenszeit" },
      { id: "anwaerter", label: "Anwärterin, Anwärter oder im Referendariat" },
      WEISS_NICHT,
    ],
  },
  {
    id: "beihilfe",
    wenn: { status: ["beamte"] },
    titel: "Haben Sie Anspruch auf Beihilfe?",
    hinweis: "Die Beihilfe ist ein Zuschuss Ihres Dienstherrn zu den Krankheitskosten.",
    optionen: [{ id: "ja", label: "Ja" }, { id: "nein", label: "Nein" }, WEISS_NICHT],
  },
  {
    id: "taetigkeit",
    wenn: { status: ["privat"] },
    titel: "Wie sind Sie zurzeit beruflich tätig?",
    optionen: [
      { id: "angestellt", label: "Angestellt" },
      { id: "selbststaendig", label: "Selbstständig oder freiberuflich" },
      { id: "verbeamtet", label: "Verbeamtet" },
      { id: "sonstiges", label: "Etwas anderes" },
    ],
  },
  {
    id: "sorge",
    wenn: [{ status: ["privat"] }, { status: ["selbststaendig"], versichertJetzt: ["privat"] }],
    titel: "Was beschäftigt Sie bei Ihrer privaten Krankenversicherung am meisten?",
    optionen: [
      { id: "beitrag", label: "Der Beitrag" },
      { id: "leistungen", label: "Die Leistungen" },
      { id: "alter", label: "Der Beitrag im Alter" },
      WEISS_NICHT,
    ],
  },
  {
    id: "situation",
    wenn: { status: ["sonstige"] },
    titel: "Was trifft am ehesten auf Sie zu?",
    optionen: [
      { id: "studium", label: "Ich studiere" },
      { id: "ohneBeschaeftigung", label: "Ich bin zurzeit ohne Beschäftigung" },
      { id: "baldAngestellt", label: "Ich werde bald angestellt" },
      { id: "baldSelbststaendig", label: "Ich mache mich bald selbstständig" },
      { id: "baldVerbeamtet", label: "Ich werde bald verbeamtet" },
      { id: "weissNicht", label: "Weiß ich noch nicht" },
    ],
  },
  {
    id: "familie",
    titel: "Wie sieht Ihre Familiensituation aus?",
    hinweis: "Wenn Sie Kinder haben und weitere planen, wählen Sie „Kinder vorhanden“.",
    optionen: [
      { id: "allein", label: "Alleinstehend, keine Kinder geplant" },
      { id: "partner", label: "In Partnerschaft, keine Kinder geplant" },
      { id: "kinderGeplant", label: "Kinder geplant" },
      { id: "kinderVorhanden", label: "Kinder vorhanden" },
      { id: "keineAngabe", label: "Möchte ich nicht angeben" },
    ],
  },
  {
    id: "wichtig",
    // nicht bei bereits privat Versicherten (dort fragt „Was beschäftigt Sie“ dasselbe)
    wenn: [
      { status: ["angestellt"] },
      { status: ["selbststaendig"], versichertJetzt: ["gesetzlich", "weissNicht"] },
      { status: ["beamte"] },
      { status: ["sonstige"] },
    ],
    titel: "Was ist Ihnen bei der Krankenversicherung am wichtigsten?",
    optionen: [
      { id: "leistungen", label: "Umfangreiche Leistungen" },
      { id: "planbar", label: "Planbare Beiträge" },
      { id: "familie", label: "Absicherung der Familie" },
      { id: "alter", label: "Absicherung im Alter" },
      WEISS_NICHT,
    ],
  },
];

/* ------------------------------------------------------------------ Gemeinsame Texte */

const VZ_QUELLE = {
  label: "Verbraucherzentrale: Private Krankenversicherung, nicht für jeden sinnvoll",
  url: "https://www.verbraucherzentrale.de/wissen/gesundheit-pflege/krankenversicherung/private-krankenversicherung-nicht-fuer-jeden-sinnvoll-13884",
};

const DAFUER_ALLGEMEIN: readonly Zeile[] = [
  "Der Beitrag hängt nicht vom Einkommen ab, sondern unter anderem vom Eintrittsalter, vom Gesundheitszustand bei Vertragsbeginn, vom Tarif und vom Selbstbehalt.",
  "Leistungen und Selbstbehalt werden im Vertrag festgelegt und lassen sich an Ihre Bedürfnisse anpassen.",
  {
    text: "Für Alleinstehende und kinderlose Ehepaare, bei denen beide berufstätig sind, kann die PKV nach Einschätzung der Verbraucherzentrale finanziell sinnvoll sein.",
    wenn: { familie: ["allein", "partner"] },
    quelle: VZ_QUELLE,
    fuerAndreas: "Quelle geprüft am 27.12.2026 (Stand der Seite 17.09.2026): „Alleinstehende und kinderlose Eheleute, die beide berufstätig sind“.",
  },
];

const DAGEGEN_ALLGEMEIN: readonly Zeile[] = [
  "Beiträge können im Laufe der Jahre steigen. Im Ruhestand sinken sie nicht automatisch.",
  "Eine Rückkehr in die gesetzliche Krankenversicherung ist oft schwierig oder nicht möglich.",
  "Kinder und Partner ohne eigenes Einkommen sind in der PKV nicht beitragsfrei mitversichert. Wer privat versichert wird, braucht einen eigenen Vertrag.",
  "Bei Vorerkrankungen sind Risikozuschläge, Leistungsausschlüsse oder eine Ablehnung möglich.",
];

const LANGFRISTIG: Punkt = {
  titel: "Eine Entscheidung für viele Jahre",
  text: "Der Wechsel in die PKV lässt sich oft nicht rückgängig machen. Prüfen Sie, ob der Beitrag auch bei Elternzeit, Teilzeit oder im Ruhestand tragbar bleibt.",
  weil: "Dieser Punkt betrifft alle, die einen Wechsel in die PKV prüfen.",
};

/** Wird bei jedem Ergebnis gezeigt. */
export const GESUNDHEIT = {
  titel: "Gesundheitsfragen",
  text: "Wenn Sie einen Antrag stellen, fragt der Versicherer nach Ihrer Gesundheit. Diese Fragen müssen vollständig und wahrheitsgemäß beantwortet werden. Im PKV-Check fragen wir nicht nach Ihrer Gesundheit.",
  link: { text: "Anonyme Risikovoranfrage: Ablauf, Nutzen und Grenzen", href: "/wissen/anonyme-risikovoranfrage" },
} as const;

export const ABSCHLUSS = "Der PKV-Check ist eine allgemeine Orientierung und ersetzt keine persönliche Beratung.";

export const TERMIN = {
  text: "Persönliches Erstgespräch mit Andreas Tonn buchen",
  href: "/termin",
  /** Für Ergebnisse ohne hervorgehobenen Termin */
  leise: "Wenn Sie trotzdem Fragen haben, können Sie ein Gespräch vereinbaren.",
} as const;

/* ------------------------------------------------------------------ Ergebnisse (erstes passendes gilt) */

export const ERGEBNISSE: readonly Ergebnis[] = [
  {
    id: "unterGrenze",
    wenn: { status: ["angestellt"], einkommen: ["unter"] },
    titel: "Angestellt mit Einkommen unter der Versicherungspflichtgrenze",
    einleitung:
      "Für Angestellte mit einem Einkommen unter der Versicherungspflichtgrenze ist eine private Vollversicherung derzeit in der Regel nicht möglich. Sie sind in der gesetzlichen Krankenversicherung pflichtversichert.",
    punkte: [
      {
        titel: "Die Grenze ändert sich jedes Jahr",
        text: `${grenzeAb} liegt die Versicherungspflichtgrenze bei ${grenzeText}. Sie wird jedes Jahr zum 1. Januar angepasst.`,
        weil: "Sie haben angegeben, dass Ihr Einkommen unter der Grenze liegt.",
      },
      {
        titel: "Wenn Ihr Einkommen steigt",
        text: "Steigt Ihr regelmäßiges Jahreseinkommen über die Grenze und voraussichtlich auch über die Grenze des folgenden Jahres, ist ein Wechsel in der Regel zum Jahreswechsel möglich. Dann lohnt es sich, die Frage neu zu prüfen.",
        weil: "Sie sind angestellt und liegen derzeit unter der Grenze.",
      },
      {
        titel: "Wenn sich Ihr Status ändert",
        text: "Wenn Sie sich selbstständig machen oder verbeamtet werden, gelten andere Regeln. Für Selbstständige und Beamte gilt diese Grenze nicht.",
        weil: "Sie sind angestellt und liegen derzeit unter der Grenze.",
      },
    ],
    fragen: [
      "Wie entwickelt sich mein regelmäßiges Einkommen in den nächsten Jahren?",
      "Ändert sich mein beruflicher Status bald, zum Beispiel durch Selbstständigkeit oder Verbeamtung?",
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
    wenn: [{ status: ["privat"] }, { status: ["selbststaendig"], versichertJetzt: ["privat"] }],
    titel: "Bereits privat versichert: Diese Punkte sind für Sie wichtig",
    einleitung:
      "Wer schon privat versichert ist, braucht meist keinen neuen Vertrag. Oft lohnt sich zuerst ein Blick auf die anderen Tarife des eigenen Versicherers.",
    punkte: [
      {
        titel: "Tarifwechsel beim eigenen Versicherer (§ 204 VVG)",
        text: "Sie können verlangen, in einen anderen Tarif Ihres Versicherers mit gleichartigem Versicherungsschutz zu wechseln. Bereits aufgebaute Rechte und Alterungsrückstellungen bleiben dabei erhalten.",
        weil: "Sie haben angegeben, dass Sie bereits privat versichert sind.",
      },
      {
        titel: "Den Vertrag nicht vorschnell kündigen",
        text: "Bei einem neuen Versicherer werden die Gesundheitsfragen neu gestellt, und Alterungsrückstellungen gehen ganz oder teilweise verloren. Kündigen Sie erst, wenn neuer Schutz sicher zugesagt ist.",
        weil: "Sie haben angegeben, dass Sie bereits privat versichert sind.",
      },
      {
        titel: "Wenn der Beitrag gestiegen ist",
        text: "Ein anderer Tarif, ein höherer Selbstbehalt oder angepasste Leistungen können den Beitrag senken. Jede dieser Änderungen hat Folgen für Ihren Schutz.",
        weil: "Sie haben angegeben, dass Sie der Beitrag beschäftigt.",
        wenn: { sorge: ["beitrag"] },
      },
      {
        titel: "Wenn Leistungen fehlen",
        text: "Prüfen Sie, welche Leistungen Ihr Tarif heute enthält und was Ihnen fehlt. Für zusätzliche Leistungen in einem neuen Tarif kann der Versicherer eine Gesundheitsprüfung verlangen.",
        weil: "Sie haben angegeben, dass Sie die Leistungen beschäftigen.",
        wenn: { sorge: ["leistungen"] },
      },
      {
        titel: "Der Beitrag im Alter",
        text: "Der Beitrag sinkt im Ruhestand nicht automatisch. Fragen Sie nach Möglichkeiten zur Beitragsentlastung im Alter und planen Sie Rücklagen ein.",
        weil: "Sie haben angegeben, dass Sie der Beitrag im Alter beschäftigt.",
        wenn: { sorge: ["alter"] },
      },
      {
        titel: "Was die neue Grenze ab 2027 für Ihren Status bedeutet",
        text: "Die Versicherungspflichtgrenze steigt 2027 deutlich. Prüfen Sie, ob und wie sich das auf Ihren Status als privat versicherte angestellte Person auswirkt. Für Personen, die schon privat versichert sind, können andere Regeln gelten.",
        weil: "Sie haben angegeben, dass Sie angestellt und privat versichert sind.",
        wenn: { status: ["privat"], taetigkeit: ["angestellt"] },
        fuerAndreas:
          "Bewusst ohne Zahl und ohne Schlussfolgerung. Bitte prüfen: besondere Jahresarbeitsentgeltgrenze bzw. Bestandsschutz für bereits privat versicherte Angestellte ab 2027.",
      },
    ],
    reserve: [
      {
        titel: "Unterlagen bereithalten",
        text: "Für eine Prüfung helfen der Versicherungsschein, die Tarifbedingungen und die letzten Schreiben zu Beitragsanpassungen.",
        weil: "Dieser Punkt hilft bei jeder Prüfung des eigenen Tarifs.",
      },
    ],
    fragen: [
      "Welche anderen Tarife meines Versicherers kommen für einen Wechsel infrage?",
      "Welche Leistungen würde ich bei einem Tarifwechsel gewinnen oder verlieren?",
      "Wie entwickelt sich mein Beitrag im Ruhestand, und welche Entlastung ist möglich?",
      "Was würde eine Kündigung für meine Alterungsrückstellungen bedeuten?",
    ],
    dafuer: [
      "Beim Tarifwechsel innerhalb des eigenen Versicherers bleiben erworbene Rechte und Alterungsrückstellungen erhalten.",
      "Für gleichartige Leistungen ist beim Tarifwechsel in der Regel keine neue Gesundheitsprüfung nötig.",
    ],
    dagegen: [
      "Ein Tarif mit weniger Leistungen senkt den Beitrag, kann aber später fehlen.",
      "Für Mehrleistungen im neuen Tarif kann der Versicherer eine Gesundheitsprüfung, einen Zuschlag oder einen Ausschluss verlangen.",
      "Ein höherer Selbstbehalt bedeutet, dass Sie mehr Kosten selbst tragen.",
    ],
    link: { text: "PKV-Tarifwechsel nach § 204 VVG: Möglichkeiten", href: "/wissen/tarifwechsel-pkv" },
    terminHervorheben: true,
  },
  {
    id: "angestellt",
    wenn: { status: ["angestellt"] },
    titel: "Angestellt mit Einkommen über der Versicherungspflichtgrenze: Diese Punkte sind für Sie wichtig",
    titelVarianten: [{ wenn: { einkommen: ["weissNicht"] }, titel: "Angestellt: Zuerst die Einkommensgrenze klären" }],
    einleitung:
      "Mit einem Einkommen über der Grenze können Angestellte zwischen gesetzlicher und privater Krankenversicherung wählen. Ob die PKV zu Ihnen passt, hängt nicht nur vom ersten Beitrag ab.",
    punkte: [
      {
        titel: "Das regelmäßige Jahreseinkommen zählt",
        text: `Maßgeblich ist das regelmäßige Jahresarbeitsentgelt, nicht ein einzelnes Monatsgehalt. Es muss die Grenze übersteigen und voraussichtlich auch die Grenze des folgenden Jahres. ${grenzeAb} liegt sie bei ${grenzeText}. Ein Wechsel ist deshalb in der Regel zum Jahreswechsel möglich.`,
        weil: "Sie haben angegeben, dass Ihr Einkommen über der Grenze liegt.",
        wenn: { einkommen: ["ueber"] },
      },
      {
        titel: "Zuerst die Grenze prüfen",
        text: `Ob Sie wählen können, hängt vom regelmäßigen Jahresarbeitsentgelt ab. ${grenzeAb} liegt die Grenze bei ${grenzeText}. Wie einzelne Bestandteile Ihres Einkommens angerechnet werden, hängt von Ihrem Arbeitsvertrag ab.`,
        weil: "Sie haben angegeben, dass Sie nicht wissen, ob Ihr Einkommen über der Grenze liegt.",
        wenn: { einkommen: ["weissNicht"] },
      },
      {
        titel: "Der Arbeitgeberzuschuss",
        text: "Ihr Arbeitgeber zahlt einen Zuschuss zum Beitrag, höchstens die Hälfte Ihres tatsächlichen Beitrags und höchstens bis zum gesetzlichen Höchstbetrag. Voraussetzung ist ein Tarif, der die gesetzlichen Anforderungen erfüllt (§ 257 SGB V).",
        weil: "Sie haben angegeben, dass Sie angestellt sind.",
      },
    ],
    reserve: [LANGFRISTIG],
    fragen: [
      "Liegt mein regelmäßiges Einkommen auch im nächsten Jahr sicher über der Grenze?",
      "Welcher Teil des Beitrags bleibt nach dem Arbeitgeberzuschuss bei mir?",
      "Erfüllt der Tarif die Voraussetzungen für den Arbeitgeberzuschuss?",
      "Was passiert mit dem Beitrag bei Elternzeit, Teilzeit oder einem Jobwechsel?",
    ],
    dafuer: DAFUER_ALLGEMEIN,
    dagegen: DAGEGEN_ALLGEMEIN,
    link: { text: "PKV für Angestellte: Wechsel, Grenze und Zuschuss", href: "/private-krankenversicherung/angestellte" },
    terminHervorheben: true,
  },
  {
    id: "selbststaendig",
    wenn: { status: ["selbststaendig"] },
    titel: "Selbstständig: Diese Punkte sind für Sie wichtig",
    einleitung:
      "Für Selbstständige gilt keine Einkommensgrenze: Sie können in der Regel zwischen gesetzlicher und privater Krankenversicherung wählen. Wichtig ist, dass der Beitrag auch in schwachen Zeiten tragbar bleibt.",
    punkte: [
      {
        titel: "Fester Beitrag bei schwankendem Einkommen",
        text: "In der PKV hängt der Beitrag nicht vom Einkommen ab. Er bleibt auch in schwachen Monaten gleich. Planen Sie ihn so, dass Sie ihn auch in einem schlechten Jahr zahlen können.",
        weil: "Sie haben angegeben, dass Ihr Einkommen schwankt oder Sie in der Gründungsphase sind.",
        wenn: { einkommenVerlauf: ["schwankend", "gruendung"] },
      },
      {
        titel: "Planbarkeit über viele Jahre",
        text: "Auch bei gleichmäßigem Einkommen sollte der Beitrag langfristig tragbar sein, auch dann, wenn die Einnahmen im Alter sinken.",
        weil: "Sie haben angegeben, dass Ihr Einkommen eher gleichmäßig ist.",
        wenn: { einkommenVerlauf: ["gleichmaessig"] },
      },
      {
        titel: "Zuerst den heutigen Schutz klären",
        text: "Klären Sie, wie Sie heute versichert sind und welche Leistungen Sie haben. Davon hängt ab, welche Schritte überhaupt infrage kommen.",
        weil: "Sie haben angegeben, dass Sie nicht wissen, wie Sie zurzeit versichert sind.",
        wenn: { versichertJetzt: ["weissNicht"] },
      },
      {
        titel: "Rücklagen und Selbstbehalt",
        text: "Ein höherer Selbstbehalt senkt den Beitrag. Dafür zahlen Sie einen Teil der Kosten selbst und brauchen entsprechende Rücklagen.",
        weil: "Sie haben angegeben, dass Sie selbstständig sind.",
      },
      {
        titel: "Krankentagegeld",
        text: "Wenn Sie krank sind, fällt Ihr Einkommen aus. Krankentagegeld kann diese Lücke schließen. Höhe und Beginn sollten zu Ihrem Einkommen und Ihren Rücklagen passen.",
        weil: "Als Selbstständige oder Selbstständiger erhalten Sie keine Lohnfortzahlung im Krankheitsfall.",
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
    fuerAndreas: "„in der Regel“: Ausnahmen bitte prüfen, z. B. Versicherungspflicht über die Künstlersozialkasse.",
  },
  {
    id: "beamte",
    wenn: { status: ["beamte"] },
    titel: "Beamtin, Beamter oder Anwärter: Diese Punkte sind für Sie wichtig",
    einleitung:
      "Für Beamtinnen und Beamte übernimmt die Beihilfe einen Teil der Krankheitskosten. Privat versichert wird in der Regel nur der übrige Teil.",
    einleitungVarianten: [
      {
        wenn: { beihilfe: ["nein"] },
        text: "Für Beamtinnen und Beamte gelten bei der Krankenversicherung eigene Regeln. Wenn Sie keine Beihilfe erhalten, klären Sie zuerst, welche Regelung Ihr Dienstherr vorsieht.",
      },
    ],
    punkte: [
      {
        titel: "Beihilfe und Restkostentarif",
        text: "Die Beihilfe übernimmt einen festen Anteil Ihrer Krankheitskosten. Ein Restkostentarif der PKV deckt den übrigen Anteil ab. Er sollte genau zu Ihrem Beihilfesatz passen.",
        weil: "Sie haben angegeben, dass Sie Anspruch auf Beihilfe haben.",
        wenn: { beihilfe: ["ja"] },
      },
      {
        titel: "Zuerst die Beihilfe klären",
        text: "Ob und in welcher Höhe Sie Beihilfe erhalten, regelt Ihr Dienstherr. Davon hängt ab, welcher Anteil privat versichert werden muss.",
        weil: "Sie haben angegeben, dass Sie nicht wissen, ob Sie Anspruch auf Beihilfe haben.",
        wenn: { beihilfe: ["weissNicht"] },
      },
      {
        titel: "Ohne Beihilfe: die Regelung Ihres Dienstherrn klären",
        text: "Fragen Sie Ihren Dienstherrn, ob Sie Heilfürsorge erhalten oder eine andere Regelung für Sie gilt. Davon hängt ab, welche Absicherung Sie zusätzlich brauchen.",
        weil: "Sie haben angegeben, dass Sie keinen Anspruch auf Beihilfe haben.",
        wenn: { beihilfe: ["nein"] },
        fuerAndreas: "Bitte prüfen, ob der Hinweis auf Heilfürsorge (z. B. Polizei, Bundeswehr, Feuerwehr) so passt.",
      },
      {
        titel: "Anwärterzeit und Referendariat",
        text: "Für Anwärterinnen, Anwärter und Referendare gibt es oft eigene Tarife. Wichtig ist, was beim Übergang in das Beamtenverhältnis auf Probe oder auf Lebenszeit gilt.",
        weil: "Sie haben angegeben, dass Sie Anwärterin, Anwärter oder im Referendariat sind.",
        wenn: { beamtenstatus: ["anwaerter"] },
      },
      {
        titel: "Ihren Status klären",
        text: "Welche Regeln gelten, hängt davon ab, ob Sie Anwärterin, Anwärter oder bereits verbeamtet sind.",
        weil: "Sie haben angegeben, dass Sie Ihren Status nicht genau kennen.",
        wenn: { beamtenstatus: ["weissNicht"] },
      },
      {
        titel: "Ehepartner und Kinder",
        text: "Für Ehe- oder Lebenspartner und Kinder gelten bei der Beihilfe oft andere Sätze. Sie sind in der PKV nicht beitragsfrei mitversichert: Wer privat versichert wird, braucht einen eigenen, passenden Tarif.",
        weil: "Sie haben eine Partnerschaft oder Kinder angegeben.",
        wenn: { familie: ["partner", "kinderGeplant", "kinderVorhanden"] },
      },
    ],
    reserve: [
      {
        titel: "Auch an den Ruhestand denken",
        text: "Der Beitrag sollte auch im Ruhestand tragbar sein. Mit der Pensionierung ändert sich oft auch der Beihilfesatz.",
        weil: "Dieser Punkt betrifft alle Beamtinnen und Beamten.",
        fuerAndreas: "Bitte prüfen, ob die Aussage zum Beihilfesatz im Ruhestand so allgemein passt.",
      },
      LANGFRISTIG,
    ],
    fragen: [
      "Welchen Beihilfesatz habe ich, und wie ändert er sich mit Kindern?",
      "Passt der Tarif genau zu meinem Beihilfesatz?",
      "Was gilt beim Übergang von der Anwärterzeit in das Beamtenverhältnis?",
      "Wie sind Ehepartner und Kinder abgesichert?",
      {
        text: "Kommt für mich auch die gesetzliche Krankenversicherung infrage, und gibt es bei meinem Dienstherrn eine pauschale Beihilfe?",
        fuerAndreas: "Pauschale Beihilfe gibt es nur in einigen Bundesländern und beim Bund nicht überall: bitte prüfen, ob die Frage so bleiben soll.",
      },
    ],
    dafuer: [
      { text: "Mit Beihilfe muss nur der übrige Teil der Kosten privat versichert werden.", wenn: { beihilfe: ["ja", "weissNicht"] } },
      ...DAFUER_ALLGEMEIN.slice(0, 2),
    ],
    dagegen: DAGEGEN_ALLGEMEIN,
    link: { text: "PKV für Beamte: Beihilfe, Restkostenversicherung und Familie", href: "/private-krankenversicherung/beamte" },
    terminHervorheben: true,
  },
  {
    id: "sonstige",
    wenn: { status: ["sonstige"] },
    titel: "Ihre Situation ändert sich: Das sollten Sie im Blick behalten",
    titelVarianten: [
      { wenn: { situation: ["studium"] }, titel: "Im Studium: Was Sie jetzt und später klären sollten" },
      { wenn: { situation: ["ohneBeschaeftigung", "weissNicht"] }, titel: "Ihre Situation ist noch offen: Das sollten Sie im Blick behalten" },
    ],
    einleitung: "Welche Krankenversicherung infrage kommt, hängt vor allem davon ab, welcher berufliche Status als Nächstes kommt.",
    punkte: [
      {
        titel: "Versicherung im Studium",
        text: "Im Studium sind Sie in der Regel gesetzlich versichert, oft über die Familie oder in der studentischen Versicherung. Wer zu Studienbeginn auf die studentische Pflichtversicherung verzichtet und sich privat versichert, bleibt bis zum Ende des Studiums daran gebunden.",
        weil: "Sie haben angegeben, dass Sie studieren.",
        wenn: { situation: ["studium"] },
        fuerAndreas: "Bitte fachlich prüfen (Verzicht auf die Versicherungspflicht zu Studienbeginn, § 8 Abs. 1 Nr. 5 SGB V).",
      },
      {
        titel: "Ohne Beschäftigung",
        text: "Ohne Beschäftigung hängt Ihr Schutz davon ab, wie Sie bisher versichert waren und ob Sie Leistungen beziehen. Ein Wechsel in die PKV ist in dieser Lage meist nicht das erste Thema.",
        weil: "Sie haben angegeben, dass Sie zurzeit ohne Beschäftigung sind.",
        wenn: { situation: ["ohneBeschaeftigung"] },
      },
      {
        titel: "Bald angestellt",
        text: `Als Angestellte oder Angestellter entscheidet Ihr regelmäßiges Einkommen im Verhältnis zur Versicherungspflichtgrenze. ${grenzeAb} liegt sie bei ${grenzeText}.`,
        weil: "Sie haben angegeben, dass Sie bald angestellt werden.",
        wenn: { situation: ["baldAngestellt"] },
      },
      {
        titel: "Bald selbstständig",
        text: "Mit der Selbstständigkeit können Sie in der Regel zwischen gesetzlicher und privater Krankenversicherung wählen. Wichtig sind dann der Beitrag bei schwankendem Einkommen, Rücklagen und Krankentagegeld.",
        weil: "Sie haben angegeben, dass Sie sich bald selbstständig machen.",
        wenn: { situation: ["baldSelbststaendig"] },
        fuerAndreas: "„in der Regel“: Ausnahmen bitte prüfen, z. B. Versicherungspflicht über die Künstlersozialkasse.",
      },
      {
        titel: "Bald verbeamtet",
        text: "Mit der Verbeamtung erhalten Sie in der Regel Beihilfe. Dann geht es um einen Tarif, der den übrigen Teil der Kosten abdeckt.",
        weil: "Sie haben angegeben, dass Sie bald verbeamtet werden.",
        wenn: { situation: ["baldVerbeamtet"] },
      },
      {
        titel: "Der nächste Status entscheidet",
        text: "Ob eine Anstellung, eine Selbstständigkeit oder eine Verbeamtung kommt, bestimmt, welche Regeln für Sie gelten. Klären Sie das zuerst.",
        weil: "Sie haben angegeben, dass Sie es noch nicht wissen.",
        wenn: { situation: ["weissNicht"] },
      },
    ],
    reserve: [
      {
        titel: "Rechtzeitig planen",
        text: "Ein Wechsel der Krankenversicherung ist an Fristen und Stichtage gebunden. Klären Sie Ihre Möglichkeiten, bevor sich Ihr Status ändert.",
        weil: "Sie haben angegeben, dass sich Ihre Situation ändert oder noch offen ist.",
      },
      LANGFRISTIG,
    ],
    fragen: [
      "Welcher berufliche Status kommt als Nächstes, und ab wann?",
      "Wie bin ich bis dahin versichert?",
      "Welche Entscheidung muss ich zu welchem Zeitpunkt treffen?",
    ],
    // keine Vorteile der PKV im Studium und ohne Beschäftigung
    dafuer: DAFUER_ALLGEMEIN.map((z) =>
      typeof z === "string"
        ? { text: z, wenn: { situation: ["baldAngestellt", "baldSelbststaendig", "baldVerbeamtet", "weissNicht"] } }
        : { ...z, wenn: [{ ...(z.wenn as Bedingung), situation: ["baldAngestellt", "baldSelbststaendig", "baldVerbeamtet", "weissNicht"] }] },
    ),
    dagegen: DAGEGEN_ALLGEMEIN,
    link: { text: "Private Krankenversicherung: Überblick", href: "/private-krankenversicherung" },
    terminHervorheben: true,
    terminLeiseWenn: { situation: ["ohneBeschaeftigung"] },
  },
];

/* ------------------------------------------------------------------ Zusätzliche Punkte (nach den Punkten des Ergebnisses; höchstens 5 Punkte insgesamt) */

export const BAUSTEINE: readonly Punkt[] = [
  {
    titel: "Kinder in der PKV",
    text: "Kinder sind in der PKV nicht beitragsfrei mitversichert. Wird ein Kind privat versichert, braucht es einen eigenen Vertrag mit eigenem Beitrag. In der gesetzlichen Krankenversicherung können Kinder unter bestimmten Voraussetzungen ohne eigenen Beitrag familienversichert sein.",
    weil: "Sie haben angegeben, dass Sie Kinder haben oder planen.",
    wenn: { familie: ["kinderGeplant", "kinderVorhanden"] },
  },
  {
    titel: "Partner ohne eigenes Einkommen",
    text: "Partner ohne eigenes Einkommen sind in der PKV nicht beitragsfrei mitversichert. Wird Ihr Partner oder Ihre Partnerin privat versichert, braucht er oder sie einen eigenen Vertrag mit eigenem Beitrag.",
    weil: "Sie haben eine Partnerschaft angegeben.",
    wenn: { familie: ["partner"] },
  },
  {
    titel: "Beitragsentwicklung",
    text: "Beiträge können im Laufe der Jahre steigen. Fragen Sie nach Alterungsrückstellungen und nach den bisherigen Beitragsanpassungen des Tarifs.",
    weil: "Sie haben angegeben, dass Ihnen planbare Beiträge am wichtigsten sind.",
    wenn: { wichtig: ["planbar"] },
  },
  {
    titel: "Absicherung im Alter",
    text: "Der Beitrag sinkt im Ruhestand nicht automatisch. Planen Sie Rücklagen ein und fragen Sie nach Möglichkeiten zur Beitragsentlastung im Alter.",
    weil: "Sie haben angegeben, dass Ihnen die Absicherung im Alter am wichtigsten ist.",
    wenn: { wichtig: ["alter"] },
  },
  {
    titel: "Leistungen im Vertrag",
    text: "In der PKV sind die Leistungen im Vertrag festgelegt. Achten Sie auf Bedingungen und Selbstbehalt, nicht nur auf den ersten Beitrag.",
    weil: "Sie haben angegeben, dass Ihnen umfangreiche Leistungen am wichtigsten sind.",
    wenn: { wichtig: ["leistungen"] },
  },
  {
    titel: "Die ganze Familie im Blick",
    text: "Prüfen Sie, wie Partner und Kinder heute und künftig versichert wären, und rechnen Sie mit dem Gesamtbeitrag für alle.",
    weil: "Sie haben angegeben, dass Ihnen die Absicherung der Familie am wichtigsten ist.",
    wenn: { wichtig: ["familie"] },
  },
];

/* ------------------------------------------------------------------ Warnungen (gut sichtbar über den Punkten) */

export const WARNUNGEN: readonly Warnung[] = [
  {
    id: "ab55",
    wenn: { alter: ["ab55"] },
    nichtBei: ["unterGrenze", "bestand"],
    titel: "Ab 55 ist eine Rückkehr in die GKV meist nicht mehr möglich",
    text: "Wer mit 55 Jahren oder älter privat versichert ist, kann in der Regel nicht mehr in die gesetzliche Krankenversicherung zurückkehren (§ 6 Abs. 3a SGB V). Eine Entscheidung für die PKV gilt dann meist dauerhaft.",
  },
  {
    id: "ab55Bestand",
    wenn: { alter: ["ab55"] },
    nurBei: ["bestand"],
    titel: "Ab 55 ist eine Rückkehr in die GKV meist nicht mehr möglich",
    text: "Wer mit 55 Jahren oder älter privat versichert ist, kann in der Regel nicht mehr in die gesetzliche Krankenversicherung zurückkehren (§ 6 Abs. 3a SGB V).",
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
