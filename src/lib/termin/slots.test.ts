// Tests der Zeitberechnung: node --experimental-strip-types --test src/lib/termin/*.test.ts  (npm run test:termin)
import assert from "node:assert/strict";
import { test } from "node:test";
import { OPENING_HOURS } from "./config.ts";
import { addDays, availableSlots, conflicts, daySlotGrid, isSlotAvailable, utcToZoned, weekday, zonedToUtc, type SlotConfig } from "./slots.ts";

const TZ = "Europe/Berlin";
const cfg: SlotConfig = { timeZone: TZ, openingHours: OPENING_HOURS, blockedDates: [], slotStepMinutes: 15, bufferMinutes: 15, minLeadHours: 24, maxDaysAhead: 60 };
const at = (date: string, time: string) => zonedToUtc(date, time, TZ);

test("Winter- und Sommerzeit: Ortszeit -> UTC", () => {
  assert.equal(new Date(at("2027-01-15", "09:00")).toISOString(), "2027-01-15T08:00:00.000Z");
  assert.equal(new Date(at("2027-07-15", "09:00")).toISOString(), "2027-07-15T07:00:00.000Z");
});

test("Zeitumstellung März 2027 (Sonntag 28.): vorher MEZ, nachher MESZ; nicht existierende Zeit wird nach vorn geschoben", () => {
  assert.equal(new Date(at("2027-03-27", "12:00")).toISOString(), "2027-03-27T11:00:00.000Z");
  assert.equal(new Date(at("2027-03-28", "12:00")).toISOString(), "2027-03-28T10:00:00.000Z");
  assert.equal(new Date(at("2027-03-28", "02:30")).toISOString(), "2027-03-28T01:30:00.000Z"); // = 03:30 MESZ
});

test("Zeitumstellung Oktober 2026 (Sonntag 25.)", () => {
  assert.equal(new Date(at("2026-10-24", "12:00")).toISOString(), "2026-10-24T10:00:00.000Z");
  assert.equal(new Date(at("2026-10-25", "12:00")).toISOString(), "2026-10-25T11:00:00.000Z");
});

test("UTC -> Ortszeit und zurück", () => {
  for (const [d, t] of [["2027-03-28", "10:15"], ["2026-10-26", "19:45"], ["2027-07-01", "08:00"], ["2027-01-02", "13:30"]]) {
    assert.deepEqual(utcToZoned(at(d, t), TZ), { date: d, time: t });
  }
});

test("Datumsrechnung und Wochentag", () => {
  assert.equal(addDays("2027-02-28", 1), "2027-03-01");
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2027-03-28", -1), "2027-03-27");
  assert.equal(weekday("2027-03-28"), 0); // Sonntag
  assert.equal(weekday("2027-03-29"), 1);
});

const now = at("2027-01-04", "09:00"); // Montag
test("Tagesgrenzen: Mo–Fr 08:00–20:00, Sa 08:00–14:00, So keine Termine", () => {
  const s15 = availableSlots("2027-01-11", "2027-01-17", 15, [], now, cfg);
  assert.equal(s15["2027-01-11"][0], "08:00");
  assert.equal(s15["2027-01-11"].at(-1), "19:45"); // 15 Minuten enden um 20:00
  const s45 = availableSlots("2027-01-11", "2027-01-17", 45, [], now, cfg);
  assert.equal(s45["2027-01-11"].at(-1), "19:15"); // 45 Minuten enden um 20:00
  assert.equal(s15["2027-01-16"].at(-1), "13:45"); // Samstag
  assert.equal(availableSlots("2027-01-16", "2027-01-16", 45, [], now, cfg)["2027-01-16"].at(-1), "13:15");
  assert.equal(s15["2027-01-17"], undefined); // Sonntag
});

test("gesperrte Tage", () => {
  const blocked = { ...cfg, blockedDates: ["2027-01-12"] };
  const s = availableSlots("2027-01-11", "2027-01-13", 15, [], now, blocked);
  assert.equal(s["2027-01-12"], undefined);
  assert.ok(s["2027-01-11"] && s["2027-01-13"]);
  assert.equal(isSlotAvailable("2027-01-12", "10:00", 15, [], now, blocked), false);
});

test("Mindestvorlauf 24 Stunden (genau 24 Stunden ist erlaubt)", () => {
  const n = at("2027-01-11", "10:00");
  assert.equal(isSlotAvailable("2027-01-12", "09:45", 15, [], n, cfg), false);
  assert.equal(isSlotAvailable("2027-01-12", "10:00", 15, [], n, cfg), true);
});

test("Mindestvorlauf zählt echte 24 Stunden, auch über die Zeitumstellung (Test mit offenem Sonntag)", () => {
  const sunOpen = { ...cfg, openingHours: { ...OPENING_HOURS, 0: [["08:00", "20:00"]] as [string, string][] } };
  const n = at("2027-10-30", "10:00"); // Samstag 10:00 MESZ = 08:00 UTC; Sonntag 31.10. endet die Sommerzeit
  const slots = availableSlots("2027-10-31", "2027-10-31", 15, [], n, sunOpen)["2027-10-31"];
  assert.equal(slots[0], "09:00"); // 08:00 UTC am Sonntag = 09:00 MEZ (nicht 10:00)
  const n2 = at("2027-03-27", "09:00"); // Samstag 09:00 MEZ, Sonntag 28.3. beginnt die Sommerzeit
  const slots2 = availableSlots("2027-03-28", "2027-03-28", 15, [], n2, sunOpen)["2027-03-28"];
  assert.equal(slots2[0], "10:00"); // 08:00 UTC = 10:00 MESZ
});

test("höchstens 60 Tage im Voraus", () => {
  const n = at("2027-01-04", "10:00"); // Montag
  const last = addDays("2027-01-04", 60); // Freitag 5.3.2027
  assert.equal(isSlotAvailable(last, "10:00", 15, [], n, cfg), true);
  assert.equal(isSlotAvailable(last, "10:15", 15, [], n, cfg), false);
  assert.equal(isSlotAvailable(addDays(last, 1), "09:00", 15, [], n, cfg), false);
});

test("belegte Zeiten mit Pause von 15 Minuten davor und danach", () => {
  const busy = [{ start: at("2027-01-12", "10:00"), end: at("2027-01-12", "10:15") }];
  const t = (time: string, minutes = 15) => isSlotAvailable("2027-01-12", time, minutes, busy, now, cfg);
  assert.equal(t("09:30"), true); // endet 09:45, Pause bis 10:00
  assert.equal(t("09:45"), false);
  assert.equal(t("10:00"), false);
  assert.equal(t("10:15"), false);
  assert.equal(t("10:30"), true);
  assert.equal(t("09:15", 30), true); // 09:15–09:45, danach Pause bis 10:00: gerade noch frei
  assert.equal(t("09:30", 30), false); // reicht bis 10:00 und verletzt die Pause
});

test("Raster: nur Startzeiten im 15-Minuten-Takt", () => {
  assert.equal(isSlotAvailable("2027-01-12", "10:10", 15, [], now, cfg), false);
  assert.equal(isSlotAvailable("2027-01-12", "07:45", 15, [], now, cfg), false);
  assert.equal(isSlotAvailable("2027-01-12", "20:00", 15, [], now, cfg), false);
});

test("ungültige Eingaben", () => {
  assert.equal(isSlotAvailable("2027-02-30", "10:00", 15, [], now, cfg), false);
  assert.equal(isSlotAvailable("2027-01-12", "25:00", 15, [], now, cfg), false);
  assert.equal(isSlotAvailable("morgen", "10:00", 15, [], now, cfg), false);
});

test("Überschneidung", () => {
  assert.equal(conflicts(100 * 60_000, 130 * 60_000, [{ start: 130 * 60_000, end: 160 * 60_000 }], 0), false);
  assert.equal(conflicts(100 * 60_000, 130 * 60_000, [{ start: 129 * 60_000, end: 160 * 60_000 }], 0), true);
  assert.equal(conflicts(100 * 60_000, 130 * 60_000, [{ start: 130 * 60_000, end: 160 * 60_000 }], 15), true);
});

test("Anzeige-Raster: alle Zeiten der Öffnungszeiten, belegte sind darin enthalten, gesperrte Tage und Sonntage fehlen", () => {
  const c = { ...cfg, blockedDates: ["2027-01-13"] };
  const grid = daySlotGrid("2027-01-11", "2027-01-17", 45, c);
  assert.equal(grid["2027-01-13"], undefined); // gesperrt
  assert.equal(grid["2027-01-17"], undefined); // Sonntag
  assert.equal(grid["2027-01-11"][0], "08:00");
  assert.equal(grid["2027-01-11"].at(-1), "19:15"); // 45 Minuten müssen vor 20:00 enden
  assert.equal(grid["2027-01-16"].at(-1), "13:15"); // Samstag bis 14:00
  // jede buchbare Zeit steht im Raster; mit Belegung bleibt das Raster gleich, die buchbaren Zeiten werden weniger
  const now = at("2027-01-08", "12:00");
  const busy = [{ start: at("2027-01-12", "10:00"), end: at("2027-01-12", "10:45") }];
  const free = availableSlots("2027-01-11", "2027-01-17", 45, busy, now, c);
  assert.ok(free["2027-01-12"].every((t) => grid["2027-01-12"].includes(t)));
  assert.ok(!free["2027-01-12"].includes("10:00") && grid["2027-01-12"].includes("10:00"));
});

test("Mittagspause 13:00–14:30: keine Termine, die hineinragen; im Anzeige-Raster bleiben die Zeiten sichtbar", () => {
  const c = { ...cfg, breaks: [["13:00", "14:30"]] as [string, string][] };
  const now = at("2027-01-08", "12:00");
  const free = (minutes: number) => availableSlots("2027-01-11", "2027-01-11", minutes, [], now, c)["2027-01-11"];
  assert.ok(free(15).includes("12:45") && free(15).includes("14:30"));
  assert.ok(!free(15).includes("13:00") && !free(15).includes("14:15"));
  assert.ok(free(45).includes("12:15") && !free(45).includes("12:30"));
  assert.equal(isSlotAvailable("2027-01-11", "13:30", 15, [], now, c), false); // auch beim Buchen abgelehnt
  assert.ok(daySlotGrid("2027-01-11", "2027-01-11", 15, c)["2027-01-11"].includes("13:30"));
});
