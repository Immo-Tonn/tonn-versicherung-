// Tests der Reservierungsdauer: Standard 2 Stunden, nie länger als bis 60 Minuten vor Terminbeginn, nie eine abgelaufene Reservierung.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

process.env.TERMIN_DB_PATH = ":memory:";
process.env.TERMIN_MAIL_MODE = "test";
process.env.TERMIN_SECRET = "test-secret-test-secret-test-secret-0123";

const { holdUntil, guaranteedHoldMinutes, holdLabel } = await import("./hold.ts");
const { HOLD_MINUTES, OPENING_HOURS } = await import("./config.ts");
const { zonedToUtc } = await import("./slots.ts");
const store = await import("./store.ts");
const service = await import("./service.ts");
const { outbox } = await import("./mail.ts");
const { readSettings, writeSettings } = await import("./settings.ts");

const MIN = 60_000;
const now = zonedToUtc("2027-01-04", "09:00", "Europe/Berlin");

beforeEach(() => {
  store.closeStore();
  outbox().length = 0;
});

const input = (startOffsetMin: number) => ({
  start_utc: now + startOffsetMin * MIN,
  type: "kurz" as const,
  name: "Erika Muster",
  phone: "+49 251 123456",
  email: "erika@example.org",
  comment: "",
  ui_locale: "de",
});

test("Standard: 120 Minuten, auch ohne gespeicherte Einstellung", () => {
  assert.equal(HOLD_MINUTES, 120);
  assert.equal(readSettings(store.getDb()).holdMinutes, 120);
});

test("holdUntil: weit entfernter Termin bekommt die volle Zeit", () => {
  assert.equal(holdUntil(now, now + 48 * 60 * MIN, 120), now + 120 * MIN);
});

test("holdUntil: nie später als 60 Minuten vor Beginn", () => {
  assert.equal(holdUntil(now, now + 150 * MIN, 120), now + 90 * MIN);
  assert.equal(holdUntil(now, now + 180 * MIN, 120), now + 120 * MIN);
});

test("holdUntil: bleibt weniger als 15 Minuten, gibt es keine Reservierung (null)", () => {
  assert.equal(holdUntil(now, now + 75 * MIN, 120), now + 15 * MIN); // genau 15: noch erlaubt
  assert.equal(holdUntil(now, now + 74 * MIN, 120), null);
  assert.equal(holdUntil(now, now + 60 * MIN, 120), null);
  assert.equal(holdUntil(now, now + 10 * MIN, 120), null);
  assert.equal(holdUntil(now, now - 10 * MIN, 120), null); // Beginn schon vorbei
});

test("Anzeige: nie länger als die Wirklichkeit", () => {
  assert.equal(guaranteedHoldMinutes(120, 24), 120);
  assert.equal(guaranteedHoldMinutes(120, 2), 60);
  assert.equal(guaranteedHoldMinutes(120, 1), 0);
  assert.equal(guaranteedHoldMinutes(30, 24), 30);
});

test("Fristtext DE/EN/RU", () => {
  assert.equal(holdLabel(120, "de"), "2 Stunden");
  assert.equal(holdLabel(60, "de"), "1 Stunde");
  assert.equal(holdLabel(30, "de"), "30 Minuten");
  assert.equal(holdLabel(90, "de"), "90 Minuten");
  assert.equal(holdLabel(120, "en"), "2 hours");
  assert.equal(holdLabel(60, "en"), "1 hour");
  assert.equal(holdLabel(15, "en"), "15 minutes");
  assert.equal(holdLabel(120, "ru"), "2 часов");
  assert.equal(holdLabel(60, "ru"), "1 часа");
  assert.equal(holdLabel(30, "ru"), "30 минут");
});

test("createTermin: Reservierung für einen nahen Termin endet 60 Minuten vor Beginn", () => {
  const r = store.createTermin(input(150), now);
  assert.ok(r.ok);
  if (r.ok) assert.equal(r.termin.hold_until, now + 90 * MIN);
});

test("createTermin: zu kurzfristig → too_soon, es wird nichts gespeichert", () => {
  const r = store.createTermin(input(70), now);
  assert.deepEqual(r, { ok: false, reason: "too_soon" });
  assert.equal(store.listTermine(now, now + 7 * 24 * 60 * MIN, now, true).length, 0);
});

test("Buchung im Standard: Frist 2 Stunden, Mail und Anzeige nennen genau diese Frist", async () => {
  writeSettings(store.getDb(), { windows: OPENING_HOURS, pause: ["13:00", "14:30"], bufferMinutes: 15, holdMinutes: 120 });
  const res = await service.submitBooking({ type: "kurz", date: "2027-01-12", time: "10:00", name: "Erika Muster", phone: "+49 251 123456", email: "erika@example.org", comment: "", privacy: true, locale: "de" }, now, "");
  assert.deepEqual(res, { ok: true });
  assert.match(outbox()[0].text, /innerhalb von 2 Stunden/);
  assert.doesNotMatch(outbox()[0].text, /120 Minuten/);
  assert.equal(service.getSlots("kurz", now)!.holdMinutes, 120);
  assert.equal(service.shownHoldMinutes(), 120);
});

test("Bereits angelegte Reservierung behält ihre alte Frist, wenn die Einstellung später wächst", () => {
  writeSettings(store.getDb(), { windows: OPENING_HOURS, pause: null, bufferMinutes: 15, holdMinutes: 30 });
  const r = store.createTermin(input(48 * 60), now);
  assert.ok(r.ok);
  const before = r.ok ? r.termin.hold_until : 0;
  assert.equal(before, now + 30 * MIN);
  writeSettings(store.getDb(), { windows: OPENING_HOURS, pause: null, bufferMinutes: 15, holdMinutes: 120 });
  assert.equal(store.getTermin(r.ok ? r.termin.id : "")!.hold_until, before);
});

test("Anzeige wird bei kurzem Vorlauf nicht länger als die Wirklichkeit", () => {
  assert.equal(guaranteedHoldMinutes(120, 24) <= 120, true);
});
