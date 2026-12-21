// Sperren, Abwesenheiten, Handeinträge, Absage/Verschiebung aus dem internen Bereich und Einstellungen: Wirkung auf die Zeiten der Website.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

process.env.TERMIN_DB_PATH = ":memory:";
process.env.TERMIN_MAIL_MODE = "test";
process.env.TERMIN_SECRET = "test-secret-test-secret-test-secret-0123";

const store = await import("./store.ts");
const service = await import("./service.ts");
const blocks = await import("./blocks.ts");
const week = await import("./week.ts");
const { readSettings, writeSettings, checkSettings } = await import("./settings.ts");
const { OPENING_HOURS } = await import("./config.ts");
const { zonedToUtc } = await import("./slots.ts");
const { outbox } = await import("./mail.ts");

const TZ = "Europe/Berlin";
const now = zonedToUtc("2027-01-04", "09:00", TZ);
const day = "2027-01-12"; // Dienstag
const times = (date = day, type = "kurz") => service.getSlots(type, now)!.days[date] ?? [];
const manual = { type: "beratung", minutes: 45, date: day, time: "10:00", name: "Max Hand", phone: "0251 1", email: "", note: "intern" };

beforeEach(() => {
  store.closeStore();
  outbox().length = 0;
  writeSettings(store.getDb(), { windows: OPENING_HOURS, pause: ["13:00", "14:30"], bufferMinutes: 15, holdMinutes: 30 });
});

test("Standard: Montag bis Freitag 9–19:15 Uhr (letzte Startzeit 19:00) mit Pause 12–13, Wochenende geschlossen; änderbar", () => {
  store.closeStore();
  const slots = service.getSlots("kurz", now)!;
  for (const d of ["2027-01-11", day, "2027-01-13", "2027-01-14", "2027-01-15"]) {
    assert.equal(slots.days[d][0], "09:00", d);
    assert.equal(slots.days[d].at(-1), "19:00", d);
    assert.ok(slots.days[d].includes("11:45") && slots.days[d].includes("13:00"), d);
    for (const t of ["12:00", "12:30", "12:45"]) assert.ok(!slots.days[d].includes(t), `${d} ${t}`);
  }
  assert.ok(slots.grid[day].includes("12:00")); // sichtbar, aber nicht wählbar
  assert.equal(slots.days["2027-01-16"], undefined); // Samstag
  assert.equal(slots.days["2027-01-17"], undefined); // Sonntag
  assert.deepEqual(week.dayViews(day, 1, now)[0].open, [{ from: "09:00", to: "12:00" }, { from: "13:00", to: "19:15" }]);
  assert.ok(writeSettings(store.getDb(), { windows: { 3: [["15:00", "16:00"]] }, pause: null, bufferMinutes: 0, holdMinutes: 60 }));
  assert.deepEqual(times("2027-01-13"), ["15:00", "15:15", "15:30", "15:45"]);
  assert.deepEqual(times(), []);
  assert.equal(service.getSlots("kurz", now)!.holdMinutes, 60);
  assert.equal(readSettings(store.getDb()).bufferMinutes, 0);
  assert.equal(readSettings(store.getDb()).pause, null);
});

test("Einstellungen werden geprüft", () => {
  const base = { pause: null, bufferMinutes: 15, holdMinutes: 30 };
  assert.equal(checkSettings({ ...base, windows: {}, pause: ["13:00", "12:00"] }), null);
  assert.equal(checkSettings({ ...base, windows: {}, pause: ["12:00", ""] }), null);
  assert.equal(checkSettings({ ...base, windows: {}, pause: ["", ""] })!.pause, null);
  assert.equal(checkSettings({ ...base, windows: { 1: [["12:00", "10:00"]] } }), null);
  assert.equal(checkSettings({ ...base, windows: { 1: [["10:00", "12:00"], ["11:00", "13:00"]] } }), null);
  assert.equal(checkSettings({ ...base, windows: { 1: [["10:07", "12:00"]] } }), null);
  assert.equal(checkSettings({ ...base, windows: {}, bufferMinutes: 7 }), null);
  assert.equal(checkSettings({ ...base, windows: {}, holdMinutes: 5 }), null);
});

test("Eingestellte Reservierungsdauer gilt für neue Buchungen und steht in der E-Mail", async () => {
  writeSettings(store.getDb(), { windows: OPENING_HOURS, pause: ["13:00", "14:30"], bufferMinutes: 15, holdMinutes: 60 });
  await service.submitBooking({ type: "kurz", date: day, time: "10:00", name: "A", phone: "0251 123456", email: "a@example.org", comment: "", privacy: true, locale: "de" }, now);
  assert.match(outbox()[0].text, /innerhalb von 60 Minuten/);
  assert.ok(!service.getSlots("kurz", now + 59 * 60_000)!.days[day].includes("10:00"));
  assert.ok(service.getSlots("kurz", now + 61 * 60_000)!.days[day].includes("10:00"));
});

test("Schnelle Sperre blendet die Zeiten auf der Website aus; aufheben bringt sie zurück", () => {
  assert.ok(blocks.quickBlock(day, "10:00", "1h", "Notiz", now));
  const after = times();
  for (const t of ["10:00", "10:15", "10:45"]) assert.ok(!after.includes(t), t);
  assert.ok(after.includes("09:45") && after.includes("11:00")); // Sperren ohne zusätzliche Pause
  const [b] = blocks.listBlocks(zonedToUtc(day, "00:00", TZ), zonedToUtc(day, "23:00", TZ));
  assert.equal(b.note, "Notiz");
  assert.ok(blocks.removeBlock(b.id));
  assert.ok(times().includes("10:00"));
});

test("2 Stunden, halber Tag, ganzer Tag", () => {
  blocks.quickBlock(day, "15:00", "2h", "", now);
  assert.ok(!times().includes("16:45") && times().includes("17:00"));
  blocks.quickBlock("2027-01-13", "09:00", "halb", "", now);
  assert.equal(times("2027-01-13")[0], "14:30"); // Vormittag gesperrt, danach Mittagspause
  blocks.quickBlock("2027-01-14", "15:00", "halb", "", now);
  assert.equal(times("2027-01-14").at(-1), "12:45");
  blocks.quickBlock("2027-01-15", "10:00", "tag", "", now);
  assert.deepEqual(times("2027-01-15"), []);
  assert.equal(blocks.quickBlock(day, "10:00", "quatsch", "", now), false);
});

test("Abwesenheit über mehrere Tage und wiederkehrend", () => {
  assert.equal(blocks.addAbsence({ from: day, to: "2027-01-14", note: "Urlaub", repeat: "", until: "" }, now), 1);
  for (const d of [day, "2027-01-13", "2027-01-14"]) assert.deepEqual(times(d), [], d);
  assert.ok(times("2027-01-15").length > 0);
  // jeden Freitag bis Ende Februar
  assert.equal(blocks.addAbsence({ from: "2027-01-15", to: "2027-01-15", note: "", repeat: "woche", until: "2027-02-28" }, now), 7);
  assert.deepEqual(times("2027-02-05"), []);
  assert.ok(times("2027-03-05").length > 0);
  const series = blocks.listBlocks(zonedToUtc("2027-02-05", "00:00", TZ), zonedToUtc("2027-02-05", "12:00", TZ))[0].series_id;
  assert.equal(blocks.removeSeries(series, now), 7);
  assert.ok(times("2027-02-05").length > 0);
  assert.equal(blocks.addAbsence({ from: day, to: "2027-01-11", note: "", repeat: "", until: "" }, now), 0);
});

test("Handeintrag blockiert die Zeit; ohne E-Mail geht nichts an den Kunden", async () => {
  assert.equal(await service.manualEntry(manual, now), "ok");
  assert.equal(outbox().length, 0);
  assert.ok(!times().includes("10:00") && !times().includes("10:45"));
  assert.equal(await service.manualEntry({ ...manual, time: "10:30" }, now), "taken");
  assert.equal(await service.manualEntry({ ...manual, time: "10:45" }, now), "ok"); // direkt anschließend von Hand erlaubt
  assert.equal(await service.manualEntry({ ...manual, date: "2027-01-03" }, now), "past");
  assert.equal(await service.manualEntry({ ...manual, date: "" }, now), "invalid");
  assert.equal(await service.manualEntry({ ...manual, time: "" }, now), "invalid");
});

test("Handeintrag nur mit Datum und Uhrzeit: 30 Minuten, ohne Name und Art, keine E-Mail", async () => {
  assert.equal(await service.manualEntry({ date: day, time: "15:00" }, now), "ok");
  const [t] = week.upcomingTermine(now);
  assert.equal(t.name, "");
  assert.equal(t.type, "");
  assert.equal(t.end_utc - t.start_utc, 30 * 60_000);
  assert.equal(outbox().length, 0);
  assert.ok(!times().includes("15:15") && times().includes("15:45"));
  assert.equal(await service.manualEntry({ date: day, time: "16:00", minutes: 7 }, now), "invalid");
  assert.equal(await service.manualEntry({ date: day, time: "16:00", type: "quatsch" }, now), "invalid");
});

test("Handeintrag ohne Name und Telefon, mit E-Mail: neutrale Anrede, kein Anrufhinweis; Absage funktioniert", async () => {
  assert.equal(await service.manualEntry({ date: day, time: "15:00", email: "x@example.org", minutes: 90 }, now), "ok_mailed");
  const m = outbox()[0];
  assert.match(m.text, /^Guten Tag,/);
  assert.match(m.text, /Termin, 90 Minuten/);
  assert.doesNotMatch(m.text, /Wir rufen Sie|undefined/);
  outbox().length = 0;
  assert.equal(await service.officeDecide(week.upcomingTermine(now)[0].id, "abgesagt", "", now), "ok");
  assert.doesNotMatch(outbox()[0].text, /undefined/);
});

test("Handeintrag mit E-Mail: Bestätigung mit .ics, ohne interne Notiz", async () => {
  assert.equal(await service.manualEntry({ ...manual, email: "max@example.org" }, now), "ok_mailed");
  assert.equal(outbox().length, 1);
  assert.equal(outbox()[0].to, "max@example.org");
  assert.equal(outbox()[0].attachments![0].filename, "termin.ics");
  assert.doesNotMatch(outbox()[0].text, /intern/);
});

test("Absage und Verschiebung geben die Zeit zurück und informieren den Kunden mit Kalender-Absage", async () => {
  for (const [time, status] of [["10:00", "abgesagt"], ["15:00", "verschoben"]] as const) {
    await service.manualEntry({ ...manual, time, email: "max@example.org" }, now);
    const t = week.upcomingTermine(now).find((x) => x.status === "bestaetigt")!;
    outbox().length = 0;
    assert.equal(await service.officeDecide(t.id, status, "", now), "ok");
    assert.ok(times().includes(time));
    assert.match(outbox()[0].text, /tonn-versicherung\.de\/termin/);
    assert.match(Buffer.from(outbox()[0].attachments![0].content, "base64").toString(), /METHOD:CANCEL[\s\S]*STATUS:CANCELLED/);
    assert.equal(await service.officeDecide(t.id, status, "", now), "already_decided");
  }
  await service.manualEntry(manual, now);
  const t = week.upcomingTermine(now)[0];
  outbox().length = 0;
  assert.equal(await service.officeDecide(t.id, "abgesagt", "", now), "ok_no_mail");
  assert.equal(outbox().length, 0);
});

test("Wochenansicht: verfügbare Abschnitte ohne Termine, Sperren und Mittagspause", async () => {
  await service.manualEntry(manual, now); // 10:00–10:45
  blocks.quickBlock(day, "16:00", "1h", "", now);
  const [d] = week.dayViews(day, 1, now);
  assert.deepEqual(d.open, [{ from: "08:00", to: "10:00" }, { from: "10:45", to: "13:00" }, { from: "14:30", to: "16:00" }, { from: "17:00", to: "20:00" }]);
  assert.equal(d.termine.length, 1);
  assert.equal(week.mondayOf("2027-01-17"), "2027-01-11");
});

test("Eigener Sperrzeitraum", () => {
  assert.equal(blocks.quickBlock(day, "15:15", "eigen", "", now, "16:45"), true);
  assert.ok(times().includes("15:00") && !times().includes("15:15") && !times().includes("16:30") && times().includes("16:45"));
  assert.equal(blocks.quickBlock(day, "15:00", "eigen", "", now, "15:00"), false);
  assert.equal(blocks.quickBlock(day, "15:00", "eigen", "", now), false);
});

test("Stundenraster eines Tages: 9–20 Uhr, Einträge, Lücken, Pause; ganzer Tag und Ausreißer", async () => {
  writeSettings(store.getDb(), { windows: { 2: [["09:00", "17:00"]] }, pause: ["12:00", "13:00"], bufferMinutes: 15, holdMinutes: 30 });
  await service.manualEntry({ date: day, time: "10:30", name: "Eva", minutes: 60 }, now);
  const { hours } = week.dayHours(day, now);
  assert.deepEqual(hours.map((h) => h.label), Array.from({ length: 11 }, (_, i) => `${String(9 + i).padStart(2, "0")}:00`));
  const parts = (label: string) => hours.find((h) => h.label === label)!.parts.map((p) => p.kind);
  assert.deepEqual(parts("09:00"), ["empty"]);
  assert.deepEqual(parts("10:00"), ["empty", "termin"]);
  assert.deepEqual(parts("11:00"), ["termin", "empty"]);
  assert.deepEqual(parts("12:00"), ["pause"]);
  assert.equal(week.dayHours(day, now, true).hours.length, 24);
  blocks.quickBlock(day, "21:00", "1h", "", now);
  assert.equal(week.dayHours(day, now).hours.at(-1)!.label, "21:00");
  blocks.quickBlock(day, "10:00", "tag", "", now);
  assert.equal(week.dayHours(day, now).hours.length, 13); // ganztägige Sperre dehnt das Raster nicht
});

test("Monatswochen und Filter der Terminliste", async () => {
  assert.deepEqual(week.monthWeeks("2027-01").map((w) => w.length), [3, 7, 7, 7, 7]);
  await service.manualEntry({ date: "2027-01-04", time: "15:00", name: "heute" }, now);
  await service.manualEntry({ date: "2027-01-08", time: "15:00", name: "Woche" }, now);
  await service.manualEntry({ date: day, time: "15:00", name: "später" }, now);
  const names = (f: "heute" | "woche" | "alle" | "vergangen", at = now) => week.filterTermine(f, at).map((t) => t.name);
  assert.deepEqual(names("heute"), ["heute"]);
  assert.deepEqual(names("woche"), ["heute", "Woche"]);
  assert.deepEqual(names("alle"), ["heute", "Woche", "später"]);
  assert.deepEqual(names("vergangen"), []);
  assert.deepEqual(names("vergangen", zonedToUtc("2027-01-09", "09:00", TZ)), ["Woche", "heute"]);
});
