// Tests der Kalenderrechnung (Monatsansicht)
import assert from "node:assert/strict";
import { test } from "node:test";
import { addMonth, monthCells, monthOf } from "./calendar.ts";

test("Monat verschieben, auch über den Jahreswechsel", () => {
  assert.equal(addMonth("2026-12", 1), "2027-01");
  assert.equal(addMonth("2027-01", -1), "2026-12");
  assert.equal(addMonth("2026-03", 12), "2027-03");
  assert.equal(monthOf("2026-12-24"), "2026-12");
});

test("Montag-Raster: Dezember 2026 beginnt an einem Dienstag (eine Leerzelle), hat 31 Tage", () => {
  const c = monthCells("2026-12");
  assert.equal(c[0], null);
  assert.equal(c[1], "2026-12-01");
  assert.equal(c.filter(Boolean).length, 31);
  assert.equal(c[c.length - 1], "2026-12-31");
});

test("Montag als Monatsanfang hat keine Leerzellen (Februar 2027, 28 Tage)", () => {
  const c = monthCells("2027-02");
  assert.equal(c[0], "2027-02-01");
  assert.equal(c.length, 28);
});

test("Schaltjahr: Februar 2028 hat 29 Tage; Sonntag als Monatsanfang hat sechs Leerzellen (Mai 2027)", () => {
  assert.equal(monthCells("2028-02").filter(Boolean).length, 29);
  const may = monthCells("2027-05");
  assert.equal(may.findIndex(Boolean), 5); // 1.5.2027 ist ein Samstag
  assert.equal(monthCells("2027-08").findIndex(Boolean), 6); // 1.8.2027 ist ein Sonntag
});

test("Zeitumstellung verschiebt keine Zellen (März und Oktober)", () => {
  assert.equal(monthCells("2027-03").filter(Boolean).length, 31);
  assert.ok(monthCells("2027-03").includes("2027-03-28"));
  assert.ok(monthCells("2026-10").includes("2026-10-25"));
  assert.equal(monthCells("2026-10").filter(Boolean).length, 31);
});
