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

const AUSWAHL: Record<string, Partial<Record<FrageId, string>>> = {
  angestelltUeber: { status: "angestellt", einkommen: "ueber" },
  angestelltWeissNicht: { status: "angestellt", einkommen: "weissNicht" },
  angestelltUnter: { status: "angestellt", einkommen: "unter" },
  selbstGesetzlich: { status: "selbststaendig", versichertJetzt: "gesetzlich", einkommenVerlauf: "schwankend" },
  selbstWeissNicht: { status: "selbststaendig", versichertJetzt: "weissNicht", einkommenVerlauf: "weissNicht" },
  selbstPrivat: { status: "selbststaendig", versichertJetzt: "privat", sorge: "beitrag" },
  beamte: { status: "beamte", beamtenstatus: "anwaerter", beihilfe: "ja" },
  beamteWeissNicht: { status: "beamte", beamtenstatus: "weissNicht", beihilfe: "weissNicht" },
  privatAngestellt: { status: "privat", taetigkeit: "angestellt", sorge: "alter" },
  privatSonstiges: { status: "privat", taetigkeit: "sonstiges", sorge: "weissNicht" },
  ...Object.fromEntries(
    ["studium", "ohneBeschaeftigung", "baldAngestellt", "baldSelbststaendig", "baldVerbeamtet", "weissNicht"].map((s) => [`sonstige_${s}`, { status: "sonstige", situation: s }]),
  ),
};

const ERWARTET: Record<string, string> = {
  angestelltUeber: "angestellt",
  angestelltWeissNicht: "angestellt",
  angestelltUnter: "unterGrenze",
  selbstGesetzlich: "selbststaendig",
  selbstWeissNicht: "selbststaendig",
  selbstPrivat: "bestand",
  beamte: "beamte",
  beamteWeissNicht: "beamte",
  privatAngestellt: "bestand",
  privatSonstiges: "bestand",
};

for (const [name, plan] of Object.entries(AUSWAHL)) {
  test(`Zweig ${name} erreicht ein Ergebnis mit 3–5 Punkten und 3–5 Fragen`, () => {
    const { a, ids } = durchlaufen(plan);
    const e = ergebnis(a);
    assert.ok(e, "Ergebnis erwartet");
    assert.equal(e.id, ERWARTET[name] ?? "sonstige");
    assert.ok(e.punkte.length >= 3 && e.punkte.length <= 5, `Punkte: ${e.punkte.length}`);
    assert.ok(e.fragen.length >= 3 && e.fragen.length <= 5, `Fragen: ${e.fragen.length}`);
    for (const p of e.punkte) assert.ok(p.weil.length > 0, "jeder Punkt hat eine Begründung");
    if (name !== "angestelltUnter") assert.ok(ids.length >= 5 && ids.length <= 7, `${ids.length} Fragen: ${ids.join(",")}`);
  });
}

test("Einkommen unter der Grenze: sofort Ergebnis nach 3 Fragen, ohne Familie und Wichtigstes, ohne große Terminschaltfläche", () => {
  const { a, ids } = durchlaufen(AUSWAHL.angestelltUnter);
  assert.deepEqual(ids, ["status", "alter", "einkommen"]);
  assert.equal(a.familie, undefined);
  const e = ergebnis(a)!;
  assert.equal(e.terminHervorheben, false);
  assert.match(e.einleitung, /in der Regel nicht möglich/);
  assert.deepEqual(e.dafuer, []);
});

test("Einkommen über der Grenze: regelmäßiges Einkommen, Folgejahr und Jahreswechsel werden erklärt", () => {
  const e = ergebnis(durchlaufen(AUSWAHL.angestelltUeber).a)!;
  const text = e.punkte.map((p) => p.text).join(" ");
  assert.match(text, /regelmäßige Jahresarbeitsentgelt/);
  assert.match(text, /folgenden Jahres/);
  assert.match(text, /Jahreswechsel/);
  assert.match(text, /84\.150 Euro im Jahr \(7\.012,50 Euro im Monat\)/);
});

test("Alter ab 55: Warnung zu § 6 Abs. 3a SGB V, aber nicht bei Einkommen unter der Grenze", () => {
  const mit = ergebnis(durchlaufen({ ...AUSWAHL.angestelltUeber, alter: "ab55" }).a)!;
  assert.equal(mit.warnungen.length, 1);
  assert.match(mit.warnungen[0].text, /§ 6 Abs\. 3a SGB V/);
  const privat = ergebnis(durchlaufen({ ...AUSWAHL.privatSonstiges, alter: "ab55" }).a)!;
  assert.equal(privat.warnungen.length, 1);
  const unter = ergebnis(durchlaufen({ ...AUSWAHL.angestelltUnter, alter: "ab55" }).a)!;
  assert.equal(unter.warnungen.length, 0);
  const jung = ergebnis(durchlaufen(AUSWAHL.angestelltUeber).a)!;
  assert.equal(jung.warnungen.length, 0);
});

test("„Weiß ich nicht“ beim Einkommen: eigener Titel und Punkt „Zuerst die Grenze prüfen“", () => {
  const e = ergebnis(durchlaufen(AUSWAHL.angestelltWeissNicht).a)!;
  assert.equal(e.titel, "Angestellt: Zuerst die Einkommensgrenze klären");
  assert.equal(e.punkte[0].titel, "Zuerst die Grenze prüfen");
});

test("„Weiß ich nicht“ bei der Beihilfe: Punkt „Zuerst die Beihilfe klären“", () => {
  const e = ergebnis(durchlaufen(AUSWAHL.beamteWeissNicht).a)!;
  assert.ok(e.punkte.some((p) => p.titel === "Zuerst die Beihilfe klären"));
});

test("„Weiß ich nicht“ ist in jeder Frage vorhanden, bei der man die Antwort nicht kennen kann", () => {
  const ohne = new Set(["alter", "status", "taetigkeit", "familie"]);
  for (const f of FRAGEN) {
    if (ohne.has(f.id)) continue;
    assert.ok(f.optionen.some((o) => o.id === "weissNicht"), `${f.id} ohne „Weiß ich nicht“`);
  }
});

test("Selbstständig und privat versichert: keine Einkommensfrage, Frage nach der Sorge, Ergebnis Tarifwechsel", () => {
  const { ids } = durchlaufen(AUSWAHL.selbstPrivat);
  assert.ok(!ids.includes("einkommenVerlauf"));
  assert.ok(ids.includes("sorge"));
  assert.ok(!ids.includes("taetigkeit"), "Tätigkeit wird bei Selbstständigen nicht gefragt");
  const e = ergebnis(durchlaufen(AUSWAHL.selbstPrivat).a)!;
  assert.match(e.punkte[0].titel, /§ 204 VVG/);
});

test("Bereits privat und angestellt: Punkt zur Grenze 2027 ohne Zahl", () => {
  const e = ergebnis(durchlaufen(AUSWAHL.privatAngestellt).a)!;
  const p = e.punkte.find((x) => x.titel.includes("2027"));
  assert.ok(p);
  assert.doesNotMatch(p.text, /\d{2}\.\d{3}/);
  const ohne = ergebnis(durchlaufen(AUSWAHL.privatSonstiges).a)!;
  assert.ok(!ohne.punkte.some((x) => x.titel.includes("2027")));
});

test("Statuswechsel entfernt die Antworten der alten Verzweigung, gemeinsame Antworten bleiben", () => {
  const { a } = durchlaufen({ ...AUSWAHL.beamte, alter: "45-54", familie: "kinderVorhanden" });
  assert.equal(a.beihilfe, "ja");
  const neu = antworten(a, "status", "angestellt");
  assert.equal(neu.beihilfe, undefined);
  assert.equal(neu.beamtenstatus, undefined);
  assert.equal(neu.alter, "45-54");
  assert.equal(neu.familie, "kinderVorhanden");
  const p = pfad(neu);
  assert.equal(p.fertig, false);
  assert.equal(p.fragen[p.fragen.length - 1].id, "einkommen");
});

test("Zurück und andere Antwort: von „privat versichert“ (selbstständig) zu „gesetzlich“ entfernt die Sorge", () => {
  const { a } = durchlaufen(AUSWAHL.selbstPrivat);
  assert.equal(a.sorge, "beitrag");
  const neu = antworten(a, "versichertJetzt", "gesetzlich");
  assert.equal(neu.sorge, undefined);
  assert.equal(pfad(neu).fragen.at(-1)!.id, "einkommenVerlauf");
});

test("Von „unter“ zu „über“: Familie und Wichtigstes werden wieder gefragt", () => {
  const { a } = durchlaufen(AUSWAHL.angestelltUnter);
  const neu = antworten(a, "einkommen", "ueber");
  assert.equal(pfad(neu).fertig, false);
  assert.equal(pfad(neu).fragen.at(-1)!.id, "familie");
});

test("Von „über“ zu „unter“: Familie und Wichtigstes werden entfernt", () => {
  const { a } = durchlaufen(AUSWAHL.angestelltUeber);
  assert.ok(a.familie && a.wichtig);
  const neu = antworten(a, "einkommen", "unter");
  assert.equal(neu.familie, undefined);
  assert.equal(neu.wichtig, undefined);
  assert.equal(ergebnis(neu)!.id, "unterGrenze");
});

test("Unbekannte Antworten werden ignoriert, bereinigen ist idempotent", () => {
  assert.deepEqual(antworten({}, "status", "hacker"), {});
  const a = durchlaufen(AUSWAHL.beamte).a;
  assert.deepEqual(bereinigen(bereinigen(a)), bereinigen(a));
  assert.deepEqual(bereinigen({ ...a, sorge: "beitrag" }), a);
});

test("Kein Ergebnis, solange Fragen offen sind", () => {
  assert.equal(ergebnis({}), null);
  assert.equal(ergebnis({ status: "beamte" }), null);
});

test("Fortschritt: Schätzung passt am Ende zur tatsächlichen Anzahl", () => {
  for (const plan of Object.values(AUSWAHL)) {
    const { a, ids } = durchlaufen(plan);
    assert.equal(geschaetzteAnzahl(a), ids.length);
  }
  assert.ok(geschaetzteAnzahl({}) >= 5);
});

test("Kinder: Punkt zum eigenen Beitrag je Kind", () => {
  const e = ergebnis(durchlaufen({ ...AUSWAHL.angestelltUeber, familie: "kinderGeplant" }).a)!;
  assert.ok(e.punkte.some((p) => /jedes Kind/.test(p.text)));
});

test("Zahl mit Jahr und Quelle", () => {
  assert.equal(versicherungspflichtgrenze.jahr, 2027);
  assert.equal(versicherungspflichtgrenze.proJahr, 84150);
  assert.equal(versicherungspflichtgrenze.proMonat * 12, versicherungspflichtgrenze.proJahr);
  assert.match(versicherungspflichtgrenze.quelle.url, /^https:\/\/www\.deutsche-rentenversicherung\.de\//);
});

test("Keine verbotenen Wörter in den Texten", async () => {
  const fs = await import("node:fs");
  const src = fs.readFileSync(new URL("./config.ts", import.meta.url), "utf8");
  for (const w of [/makler/i, /unabhängig/i, /kostenlos/i, /freiwillig/i, /\bfrei\b/i, /vergleich/i, /befrei/i, /%/]) assert.doesNotMatch(src, w);
});
