import assert from "node:assert/strict";
import { test } from "node:test";
import { FRAGEN, type Antworten, type FrageId } from "./config.ts";
import { antworten, bereinigen, ergebnis, geschaetzteAnzahl, pfad } from "./logic.ts";
import { versicherungspflichtgrenze } from "./rechengroessen.ts";

/** Beantwortet der Reihe nach die jeweils nächste offene Frage mit der Antwort aus `plan` (sonst erste Option). */
function durchlaufen(plan: Partial<Record<FrageId, string>>): { a: Antworten; ids: FrageId[] } {
  let a: Antworten = {};
  const ids: FrageId[] = [];
  for (let i = 0; i < 20; i++) {
    const p = pfad(a);
    if (p.fertig) return { a, ids };
    const f = p.fragen[p.fragen.length - 1];
    ids.push(f.id);
    a = antworten(a, f.id, plan[f.id] ?? f.optionen[0].id);
  }
  throw new Error("Endlosschleife");
}
const E = (plan: Partial<Record<FrageId, string>>) => ergebnis(durchlaufen(plan).a)!;

const G = { versichert: "gesetzlich" } as const;

const AUSWAHL: Record<string, { plan: Partial<Record<FrageId, string>>; erwartet: string; fragen: FrageId[] }> = {
  angestelltUeber: { plan: { beruf: "angestellt", ...G, einkommen: "ja" }, erwartet: "angestellt", fragen: ["beruf", "versichert", "einkommen", "warum", "kinder", "alter"] },
  angestelltUnsicher: { plan: { beruf: "angestellt", versichert: "anders", einkommen: "unsicher" }, erwartet: "angestellt", fragen: ["beruf", "versichert", "einkommen", "warum", "kinder", "alter"] },
  angestelltUnter: { plan: { beruf: "angestellt", ...G, einkommen: "nein" }, erwartet: "unterGrenze", fragen: ["beruf", "versichert", "einkommen"] },
  selbst: { plan: { beruf: "selbststaendig", ...G, einnahmen: "schwankend" }, erwartet: "selbststaendig", fragen: ["beruf", "versichert", "einnahmen", "warum", "kinder", "alter"] },
  verbeamtet: { plan: { beruf: "verbeamtet", ...G, beihilfe: "ja" }, erwartet: "beamte", fragen: ["beruf", "versichert", "beihilfe", "warum", "kinder", "alter"] },
  anwaerter: { plan: { beruf: "anwaerter", ...G, beihilfe: "unsicher" }, erwartet: "beamte", fragen: ["beruf", "versichert", "beihilfe", "warum", "kinder", "alter"] },
  studium: { plan: { beruf: "studium", ...G, naechstes: "anstellung" }, erwartet: "sonstige", fragen: ["beruf", "versichert", "naechstes", "kinder", "alter"] },
  nichtBerufstaetig: { plan: { beruf: "nichtBerufstaetig", ...G, naechstes: "offen" }, erwartet: "sonstige", fragen: ["beruf", "versichert", "naechstes", "kinder", "alter"] },
  ...Object.fromEntries(
    ["angestellt", "selbststaendig", "verbeamtet", "anwaerter", "studium", "nichtBerufstaetig"].map((beruf) => [
      `privat_${beruf}`,
      { plan: { beruf, versichert: "privat", klaeren: "gestiegen" }, erwartet: "bestand", fragen: ["beruf", "versichert", "klaeren", "kinder", "alter"] as FrageId[] },
    ]),
  ),
};

for (const [name, { plan, erwartet, fragen }] of Object.entries(AUSWAHL)) {
  test(`Weg ${name}: Fragen in Reihenfolge, Ergebnis ${erwartet}, 3–5 Punkte und Fragen`, () => {
    const { a, ids } = durchlaufen(plan);
    assert.deepEqual(ids, fragen);
    const e = ergebnis(a);
    assert.ok(e, "Ergebnis erwartet");
    assert.equal(e.id, erwartet);
    assert.ok(e.punkte.length >= 3 && e.punkte.length <= 5, `Punkte: ${e.punkte.length}`);
    assert.ok(e.fragen.length >= 3 && e.fragen.length <= 5, `Fragen: ${e.fragen.length}`);
    for (const p of e.punkte) assert.ok(p.weil.length > 0, "jeder Punkt hat eine Begründung");
    assert.match(e.titel, /^(Sie |Ihre Situation)/, "Titel spricht die Person an");
  });
}

test("Jede Kombination aller Antworten führt zu einem Ergebnis mit 3–5 Punkten", () => {
  let n = 0;
  const rec = (a: Antworten) => {
    const p = pfad(a);
    if (p.fertig) {
      const e = ergebnis(a);
      assert.ok(e, JSON.stringify(a));
      assert.ok(e.punkte.length >= 3 && e.punkte.length <= 5, `${e.punkte.length} Punkte bei ${JSON.stringify(a)}`);
      assert.ok(e.fragen.length >= 3 && e.fragen.length <= 5);
      n++;
      return;
    }
    const f = p.fragen.at(-1)!;
    for (const o of f.optionen) rec(antworten(a, f.id, o.id));
  };
  rec({});
  assert.ok(n > 100, `${n} Wege`);
});

test("Einkommen unter der Grenze: sofort Ergebnis, ohne Kinder und Alter, ohne große Terminschaltfläche", () => {
  const { a } = durchlaufen(AUSWAHL.angestelltUnter.plan);
  assert.equal(a.kinder, undefined);
  assert.equal(a.alter, undefined);
  const e = ergebnis(a)!;
  assert.equal(e.terminHervorheben, false);
  assert.match(e.einleitung, /in der Regel nicht möglich/);
  assert.match(e.einleitung, /Versicherungspflichtgrenze\. Das ist die Einkommensgrenze, ab der/);
  assert.deepEqual(e.dafuer, []);
});

test("Frage zum Einkommen nennt die Zahl aus rechengroessen.ts", () => {
  const f = FRAGEN.find((x) => x.id === "einkommen")!;
  assert.equal(f.titel, "Verdienen Sie mehr als 84.150 Euro brutto im Jahr?");
  assert.match(f.hinweis!, /ab dem 1\. Januar 2027/);
});

test("Einkommen über der Grenze: regelmäßiges Einkommen, nächstes Jahr, Jahreswechsel; Grenze erklärt", () => {
  const e = E({ ...AUSWAHL.angestelltUeber.plan });
  const text = e.punkte.map((p) => p.text).join(" ");
  assert.match(text, /regelmäßiges Jahreseinkommen/);
  assert.match(text, /Grenze des nächsten Jahres/);
  assert.match(text, /Jahreswechsel/);
  assert.match(text, /84\.150 Euro im Jahr \(7\.012,50 Euro im Monat\)/);
  assert.match(e.einleitung, /Versicherungspflichtgrenze\. Das ist die Einkommensgrenze, ab der/);
  assert.equal(e.titel, "Sie sind angestellt und verdienen über der Grenze: Darauf kommt es jetzt an");
});

test("Knapp an der Grenze oder unsicher: eigener Titel, eigene Einleitung, Punkt „Erst die Grenze prüfen“", () => {
  const e = E(AUSWAHL.angestelltUnsicher.plan);
  assert.match(e.titel, /nicht sicher, ob Sie über der Grenze liegen/);
  assert.match(e.einleitung, /hängt von der Versicherungspflichtgrenze ab\. Das ist die Einkommensgrenze.*Klären Sie zuerst, ob Sie darüber liegen\./);
  assert.equal(e.punkte[0].titel, "Erst die Grenze prüfen");
});

test("Arbeitgeberzuschuss nennt den gesetzlichen Höchstbetrag", () => {
  assert.match(E(AUSWAHL.angestelltUeber.plan).punkte.find((p) => p.titel === "Der Zuschuss Ihres Arbeitgebers")!.text, /höchstens bis zum gesetzlichen Höchstbetrag/);
});

test("Alter ab 55: Warnung zu § 6 Abs. 3a SGB V; bei bereits privat Versicherten ohne „dauerhaft“", () => {
  const neu = E({ ...AUSWAHL.angestelltUeber.plan, alter: "ab55" });
  assert.equal(neu.warnungen.length, 1);
  assert.match(neu.warnungen[0].text, /§ 6 Abs\. 3a SGB V/);
  assert.match(neu.warnungen[0].text, /dauerhaft/);
  const bestand = E({ ...AUSWAHL.privat_angestellt.plan, alter: "ab55" });
  assert.equal(bestand.warnungen.length, 1);
  assert.doesNotMatch(bestand.warnungen[0].text, /dauerhaft/);
  assert.equal(E(AUSWAHL.angestelltUeber.plan).warnungen.length, 0);
});

test("„Privat“ führt immer zum Ergebnis für bereits privat Versicherte, ohne Frage nach dem Grund", () => {
  for (const beruf of ["angestellt", "selbststaendig", "verbeamtet", "anwaerter", "studium", "nichtBerufstaetig"]) {
    const { a, ids } = durchlaufen({ beruf, versichert: "privat" });
    assert.equal(ergebnis(a)!.id, "bestand", beruf);
    assert.ok(!ids.includes("warum") && !ids.includes("einkommen") && !ids.includes("einnahmen") && !ids.includes("beihilfe"), beruf);
  }
});

test("Angestellt und privat: besondere Grenze 2027 (§ 6 Abs. 8 SGB V); verbeamtet und privat: Beihilfesatz", () => {
  const ang = E(AUSWAHL.privat_angestellt.plan);
  const p = ang.punkte.find((x) => x.titel.includes("2027"));
  assert.ok(p);
  assert.equal(
    p.text,
    "Für Angestellte, die am 31. Dezember 2026 wegen ihres Einkommens versicherungsfrei und schon privat versichert waren, gilt 2027 eine niedrigere Grenze: 80.550 Euro im Jahr statt 84.150 Euro. Wer schon seit Ende 2002 privat versichert ist, für den kann eine andere Grenze gelten. Lassen Sie prüfen, ob das auf Sie zutrifft, zum Beispiel wenn sich Ihr Gehalt ändert.",
  );
  for (const beruf of ["verbeamtet", "anwaerter"]) assert.ok(E({ beruf, versichert: "privat" }).punkte.some((x) => /Beihilfesatz/.test(x.titel)), beruf);
  const selbst = E(AUSWAHL.privat_selbststaendig.plan);
  assert.ok(!selbst.punkte.some((x) => x.titel.includes("2027") || /Beihilfesatz/.test(x.titel)));
});

test("Bereits privat: jede Antwort auf „Was möchten Sie klären“ hat einen eigenen Punkt", () => {
  const titel = { gestiegen: "Wenn Ihr Beitrag gestiegen ist", leistungen: "Wenn Sie andere Leistungen möchten", alter: "Ihr Beitrag im Alter", passt: "Passt Ihr Tarif noch zu Ihnen?" };
  for (const [klaeren, t] of Object.entries(titel)) assert.ok(E({ beruf: "studium", versichert: "privat", klaeren }).punkte.some((p) => p.titel === t), klaeren);
});

test("Grund für den Check: eigene Punkte, keine Ersparnis versprochen", () => {
  const hoch = E({ ...AUSWAHL.angestelltUeber.plan, warum: "beitragHoch" }).punkte.find((p) => p.titel === "Wenn Ihnen Ihr Beitrag hoch vorkommt")!;
  assert.match(hoch.text, /keine sichere Ersparnis/);
  assert.match(hoch.text, /Leistungen, Selbstbehalt, Ihre Familie und den Beitrag im Alter/);
  assert.ok(E({ ...AUSWAHL.selbst.plan, warum: "leistungen" }).punkte.some((p) => /Bedingungen des Tarifs/.test(p.text)));
  assert.ok(E({ ...AUSWAHL.verbeamtet.plan, warum: "situation" }).punkte.some((p) => /ab welchem Tag/.test(p.text)));
});

test("Beamte: Beihilfe ja / Heilfürsorge / unsicher getrennt; Frage nach GKV und pauschaler Beihilfe", () => {
  const ja = E(AUSWAHL.verbeamtet.plan);
  assert.ok(ja.punkte.some((p) => /Restkostentarif ab\. Das ist ein PKV-Tarif, der genau den Teil zahlt/.test(p.text)));
  assert.ok(ja.dafuer.some((z) => /Mit Beihilfe/.test(z.text)));
  assert.ok(ja.fragen.some((q) => /pauschale Beihilfe/.test(q)));
  const nein = E({ ...AUSWAHL.verbeamtet.plan, beihilfe: "nein" });
  assert.ok(nein.punkte.some((p) => p.titel === "Heilfürsorge oder andere Regelung"));
  assert.ok(!nein.dafuer.some((z) => /Mit Beihilfe/.test(z.text)));
  assert.doesNotMatch(nein.einleitung, /übernimmt einen Teil/);
  const unsicher = E({ ...AUSWAHL.verbeamtet.plan, beihilfe: "unsicher" });
  assert.ok(unsicher.punkte.some((p) => p.titel === "Erst die Beihilfe klären"));
  assert.equal(
    unsicher.einleitung,
    "Beamtinnen und Beamte bekommen meist Beihilfe: Der Dienstherr übernimmt dann einen Teil der Krankheitskosten. Klären Sie zuerst, ob und in welcher Höhe das für Sie gilt.",
  );
  const anw = E(AUSWAHL.anwaerter.plan);
  assert.match(anw.titel, /Anwärter\/in oder im Referendariat/);
  for (const kinder of ["ja", "nein"]) {
    const f = E({ ...AUSWAHL.anwaerter.plan, kinder }).fragen;
    assert.ok(f.length <= 5 && f.some((q) => /pauschale Beihilfe/.test(q)) && f.some((q) => /nach der Anwärterzeit/.test(q)), kinder);
  }
});

test("Selbstständige: „in der Regel“ wählen", () => {
  assert.match(E(AUSWAHL.selbst.plan).einleitung, /in der Regel zwischen/);
  assert.ok(E({ beruf: "studium", ...G, naechstes: "selbststaendigkeit" }).punkte.some((p) => /in der Regel zwischen/.test(p.text)));
});

test("Vorteil laut Verbraucherzentrale nur bei „Nein“ zu Kindern, mit Quelle", () => {
  const vz = (kinder: string) => E({ ...AUSWAHL.angestelltUeber.plan, kinder }).dafuer.find((z) => /Verbraucherzentrale/.test(z.text));
  assert.ok(vz("nein")?.quelle?.url.startsWith("https://www.verbraucherzentrale.de/"));
  for (const k of ["ja", "geplant", "keineAngabe"]) assert.equal(vz(k), undefined, k);
});

test("Kinder: „nicht beitragsfrei mitversichert“ an der richtigen Stelle", () => {
  for (const plan of [AUSWAHL.angestelltUeber.plan, AUSWAHL.selbst.plan]) {
    const e = E({ ...plan, kinder: "ja" });
    const k = e.punkte.find((p) => p.titel === "Kinder in der PKV")!;
    assert.ok(k.text.startsWith("Kinder und Partner ohne eigenes Einkommen sind in der PKV nicht beitragsfrei mitversichert."));
    assert.ok(!e.dagegen.some((z) => /nicht beitragsfrei/.test(z.text)));
  }
  for (const plan of [AUSWAHL.verbeamtet.plan, AUSWAHL.anwaerter.plan]) {
    const e = E({ ...plan, kinder: "geplant" });
    assert.ok(e.punkte.some((p) => p.titel === "Ehepartner und Kinder"));
    assert.ok(!e.punkte.some((p) => p.titel === "Kinder in der PKV"));
    assert.ok(!e.dagegen.some((z) => /nicht beitragsfrei/.test(z.text)));
  }
  for (const beruf of ["studium", "nichtBerufstaetig"]) {
    const e = E({ beruf, ...G, kinder: "ja" });
    assert.ok(!e.punkte.some((p) => p.titel === "Kinder in der PKV"), beruf);
    assert.ok(e.dagegen.some((z) => /nicht beitragsfrei/.test(z.text)), beruf);
  }
  assert.ok(E({ ...AUSWAHL.angestelltUeber.plan, kinder: "nein" }).dagegen.some((z) => /nicht beitragsfrei/.test(z.text)));
});

test("Jedes Ergebnis nennt „nicht beitragsfrei mitversichert“ höchstens einmal, bei Kindern genau einmal", () => {
  for (const { a, e } of alleErgebnisse()) {
    const n = (ganzerText(e).match(/nicht beitragsfrei mitversichert/g) ?? []).length;
    assert.ok(n <= 1, `${n}x bei ${JSON.stringify(a)}`);
    if (e.id !== "unterGrenze" && (a.kinder === "ja" || a.kinder === "geplant")) assert.equal(n, 1, JSON.stringify(a));
  }
});

test("Heilfürsorge: keine Fragen zum Beihilfesatz, dafür zwei eigene Fragen", () => {
  for (const beruf of ["verbeamtet", "anwaerter"]) for (const kinder of ["ja", "nein"]) {
    const e = E({ beruf, ...G, beihilfe: "nein", warum: "informieren", kinder, alter: "u35" });
    assert.ok(!e.fragen.some((q) => /Beihilfesatz/.test(q)), beruf);
    assert.ok(e.fragen.includes("Was übernimmt die Heilfürsorge oder meine Regelung, und welche Absicherung brauche ich zusätzlich?"));
    assert.ok(e.fragen.includes("Was gilt für mich, wenn die Heilfürsorge endet, zum Beispiel im Ruhestand?"));
  }
  const ja = E(AUSWAHL.verbeamtet.plan);
  assert.ok(ja.fragen.some((q) => /Beihilfesatz/.test(q)));
  assert.ok(!ja.fragen.some((q) => /Heilfürsorge/.test(q)));
  const u = E({ ...AUSWAHL.verbeamtet.plan, beihilfe: "unsicher" }).punkte.find((p) => p.titel === "Erst die Beihilfe klären")!;
  assert.equal(u.text, "Fragen Sie Ihre Beihilfestelle nach Ihrem Beihilfesatz. Erst dann lässt sich sagen, welchen Teil Sie privat versichern müssen.");
});

test("Studium und nicht berufstätig: keine PKV-Vorteile; nicht berufstätig nur Textlink zum Termin", () => {
  for (const beruf of ["studium", "nichtBerufstaetig"]) {
    const e = E({ beruf, ...G, kinder: "nein" });
    assert.deepEqual(e.dafuer, [], beruf);
    assert.ok(e.dagegen.length > 0);
  }
  const nb = E(AUSWAHL.nichtBerufstaetig.plan);
  assert.equal(nb.titel, "Ihre Situation ist noch offen: Das sollten Sie im Blick behalten");
  assert.equal(nb.terminHervorheben, false);
  const st = E(AUSWAHL.studium.plan);
  assert.equal(st.titel, "Sie studieren: Das sollten Sie jetzt und später klären");
  assert.equal(st.terminHervorheben, true);
});

test("Berufswechsel entfernt die Antworten der alten Verzweigung, gemeinsame Antworten bleiben", () => {
  const { a } = durchlaufen({ ...AUSWAHL.verbeamtet.plan, kinder: "ja", alter: "45-54" });
  assert.equal(a.beihilfe, "ja");
  const neu = antworten(a, "beruf", "angestellt");
  assert.equal(neu.beihilfe, undefined);
  assert.equal(neu.versichert, "gesetzlich");
  assert.equal(neu.warum, a.warum);
  assert.equal(neu.kinder, "ja");
  assert.equal(neu.alter, "45-54");
  assert.equal(pfad(neu).fragen.at(-1)!.id, "einkommen");
});

test("Wechsel zu „Privat“ entfernt Einkommen und Grund; zurück zu „Gesetzlich“ entfernt „Was möchten Sie klären“", () => {
  const { a } = durchlaufen(AUSWAHL.angestelltUeber.plan);
  const privat = antworten(a, "versichert", "privat");
  assert.equal(privat.einkommen, undefined);
  assert.equal(privat.warum, undefined);
  assert.equal(pfad(privat).fragen.at(-1)!.id, "klaeren");
  const zurueck = antworten({ ...privat, klaeren: "passt" }, "versichert", "gesetzlich");
  assert.equal(zurueck.klaeren, undefined);
});

test("Von „Nein“ zu „Ja“ beim Einkommen: Grund, Kinder und Alter werden wieder gefragt; umgekehrt entfernt", () => {
  const { a } = durchlaufen(AUSWAHL.angestelltUnter.plan);
  const ja = antworten(a, "einkommen", "ja");
  assert.equal(pfad(ja).fragen.at(-1)!.id, "warum");
  const voll = durchlaufen(AUSWAHL.angestelltUeber.plan).a;
  const nein = antworten(voll, "einkommen", "nein");
  assert.equal(nein.warum, undefined);
  assert.equal(nein.kinder, undefined);
  assert.equal(nein.alter, undefined);
  assert.equal(ergebnis(nein)!.id, "unterGrenze");
});

test("Unbekannte Antworten werden ignoriert, bereinigen ist idempotent", () => {
  assert.deepEqual(antworten({}, "beruf", "hacker"), {});
  const a = durchlaufen(AUSWAHL.verbeamtet.plan).a;
  assert.deepEqual(bereinigen(bereinigen(a)), bereinigen(a));
  assert.deepEqual(bereinigen({ ...a, klaeren: "passt" }), a);
});

test("Kein Ergebnis, solange Fragen offen sind", () => {
  assert.equal(ergebnis({}), null);
  assert.equal(ergebnis({ beruf: "verbeamtet" }), null);
});

test("Fortschritt: Schätzung passt am Ende zur tatsächlichen Anzahl", () => {
  for (const { plan } of Object.values(AUSWAHL)) {
    const { a, ids } = durchlaufen(plan);
    assert.equal(geschaetzteAnzahl(a), ids.length);
  }
  assert.ok(geschaetzteAnzahl({}) >= 5);
});

test("Zahl mit Jahr und Quelle", () => {
  assert.equal(versicherungspflichtgrenze.jahr, 2027);
  assert.equal(versicherungspflichtgrenze.proJahr, 84150);
  assert.equal(versicherungspflichtgrenze.proMonat * 12, versicherungspflichtgrenze.proJahr);
  assert.match(versicherungspflichtgrenze.quelle.url, /^https:\/\/www\.deutsche-rentenversicherung\.de\//);
});

test("Alte Fragen sind entfernt", () => {
  const ids = FRAGEN.map((f) => f.id as string);
  for (const alt of ["status", "taetigkeit", "versichertJetzt", "beamtenstatus", "situation", "familie", "wichtig"]) assert.ok(!ids.includes(alt), alt);
});

test("Keine verbotenen Wörter in den Texten", async () => {
  const fs = await import("node:fs");
  const src = fs.readFileSync(new URL("./config.ts", import.meta.url), "utf8");
  for (const w of [/makler/i, /unabhängig/i, /kostenlos/i, /freiwillig/i, /\bfrei\b/i, /vergleich/i, /befrei/i, /%/]) assert.doesNotMatch(src, w);
});

/** Gesamter sichtbarer Text eines Ergebnisses in Lesereihenfolge */
const ganzerText = (e: NonNullable<ReturnType<typeof ergebnis>>) =>
  [e.titel, e.einleitung, ...e.warnungen.flatMap((w) => [w.titel, w.text]), ...e.punkte.flatMap((p) => [p.titel, p.text, p.weil]), ...e.fragen, ...e.dafuer.map((z) => z.text), ...e.dagegen.map((z) => z.text)].join("\n");

function alleErgebnisse(): { a: Antworten; e: NonNullable<ReturnType<typeof ergebnis>> }[] {
  const out: { a: Antworten; e: NonNullable<ReturnType<typeof ergebnis>> }[] = [];
  const rec = (a: Antworten) => {
    const p = pfad(a);
    if (p.fertig) return void out.push({ a, e: ergebnis(a)! });
    const f = p.fragen.at(-1)!;
    for (const o of f.optionen) rec(antworten(a, f.id, o.id));
  };
  rec({});
  return out;
}

test("Fachbegriffe: beim ersten Vorkommen im Fließtext folgt die Erklärung als eigener Satz", () => {
  for (const { a, e } of alleErgebnisse()) {
    const fliess = [e.einleitung, ...e.punkte.map((p) => p.text), ...e.dafuer.map((z) => z.text), ...e.dagegen.map((z) => z.text)].join(" ");
    const regeln: [string, RegExp][] = [
      ["Versicherungspflichtgrenze", /^Versicherungspflichtgrenze( an| ab)?\. Das ist die Einkommensgrenze, ab der Angestellte nicht mehr gesetzlich versichert sein müssen\./],
      ["Restkostentarif", /^Restkostentarif ab\. Das ist ein PKV-Tarif, der genau den Teil zahlt, den die Beihilfe nicht übernimmt\./],
    ];
    for (const [wort, re] of regeln) {
      const i = fliess.indexOf(wort);
      if (i >= 0) assert.match(fliess.slice(i), re, `${wort} bei ${JSON.stringify(a)}`);
    }
    assert.doesNotMatch(ganzerText(e), /, also (die|ein)|(unter|über|von) die Versicherungspflichtgrenze/, JSON.stringify(a));
  }
});

test("Ruhestand: Beitrag richtet sich nicht nach Rente bzw. Pension; nirgends „sinkt … nicht von selbst“", () => {
  for (const { a, e } of alleErgebnisse()) {
    const t = ganzerText(e);
    assert.doesNotMatch(t, /nicht von selbst/, JSON.stringify(a));
    const beamte = a.beruf === "verbeamtet" || a.beruf === "anwaerter";
    if (beamte) assert.doesNotMatch(t, /Höhe Ihrer Rente/, JSON.stringify(a));
    else assert.doesNotMatch(t, /Höhe Ihrer Pension/, JSON.stringify(a));
  }
  assert.ok(E(AUSWAHL.verbeamtet.plan).dagegen.some((z) => z.text === "Ihr Beitrag kann mit den Jahren steigen. Im Ruhestand richtet er sich nicht nach der Höhe Ihrer Pension."));
  assert.ok(E(AUSWAHL.selbst.plan).dagegen.some((z) => z.text === "Ihr Beitrag kann mit den Jahren steigen. Im Ruhestand richtet er sich nicht nach der Höhe Ihrer Rente."));
  assert.ok(E({ beruf: "angestellt", versichert: "privat", klaeren: "alter" }).punkte.some((p) => p.text.startsWith("Im Ruhestand richtet sich Ihr Beitrag nicht nach der Höhe Ihrer Rente.")));
  assert.ok(E({ beruf: "verbeamtet", versichert: "privat", klaeren: "alter" }).punkte.some((p) => p.text.startsWith("Im Ruhestand richtet sich Ihr Beitrag nicht nach der Höhe Ihrer Pension.")));
});
