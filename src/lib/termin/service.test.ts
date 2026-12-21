// Tests von Reservierung, Bestätigung, Verfall, Absage/Verschiebung, Limits, E-Mails, Erinnerung, Löschung.
// Datenbank im Speicher, E-Mails nur im Zwischenspeicher (nie echter Versand).
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

process.env.TERMIN_DB_PATH = ":memory:";
process.env.TERMIN_MAIL_MODE = "test";
process.env.TERMIN_SECRET = "test-secret-test-secret-test-secret-0123";

const { zonedToUtc } = await import("./slots.ts");
const service = await import("./service.ts");
const store = await import("./store.ts");
const { outbox, mailMode } = await import("./mail.ts");
const { createToken, verifyToken } = await import("./token.ts");
const { HOLD_MINUTES, MEETING_TYPES } = await import("./config.ts");

const TZ = "Europe/Berlin";
const OFFICE = "andreas@tonn-versicherung.de";
const MIN = 60_000;
const now = zonedToUtc("2027-01-04", "09:00", TZ);
const base = { type: "kurz", date: "2027-01-12", time: "10:00", name: "Erika Muster", phone: "+49 251 123456", email: "erika@example.org", comment: "", privacy: true, locale: "de" };
const OK = { ok: true } as const;

const { writeSettings } = await import("./settings.ts");
const { OPENING_HOURS } = await import("./config.ts");

beforeEach(() => {
  store.closeStore();
  outbox().length = 0;
  writeSettings(store.getDb(), { windows: OPENING_HOURS, pause: ["13:00", "14:30"], bufferMinutes: 15, holdMinutes: 30 });
});

const book = (over: Partial<typeof base> = {}, at = now, ip = "") => service.submitBooking({ ...base, ...over }, at, ip);
const tokenIn = (text: string, label: string) => text.match(new RegExp(`${label}: \\S+\\?t=(\\S+)`))![1];
const lastToken = (label = "Termin bestätigen") => tokenIn(outbox().at(-1)!.text, label);
const free = (time: string, at = now) => service.getSlots("kurz", at)!.days["2027-01-12"].includes(time);
const icsOf = (m: { attachments?: { content: string }[] }) => Buffer.from(m.attachments![0].content, "base64").toString();

/** Reservieren und bestätigen; liefert die E-Mail an den Kunden und an das Büro */
async function confirmed(over: Partial<typeof base> = {}) {
  assert.deepEqual(await book(over), OK);
  const token = lastToken(over.locale === "en" ? "Confirm appointment" : "Termin bestätigen");
  outbox().length = 0;
  assert.equal((await service.confirmByToken(token, now + MIN)).state, "ok");
  const [customer, office] = outbox();
  outbox().length = 0;
  return { token, customer, office };
}

test("Testmodus: es wird nie echt versendet", () => {
  assert.equal(mailMode(), "test");
});

test("Reservierung: nur der Kunde bekommt die Bitte um Bestätigung; Zeitraum samt Pause ist belegt", async () => {
  assert.equal(HOLD_MINUTES, 30);
  assert.deepEqual(await book(), OK);
  assert.equal(outbox().length, 1);
  const m = outbox()[0];
  assert.equal(m.to, "erika@example.org");
  assert.equal(m.subject, "Bitte bestätigen Sie Ihren Termin");
  assert.match(m.text, /Dienstag, 12\. Januar 2027, 10:00 Uhr/);
  assert.match(m.text, /Kurzgespräch, 15 Minuten/);
  assert.match(m.text, /\/termin\/bestaetigen\?t=/);
  assert.match(m.html!, />Termin bestätigen<\/a>/);
  assert.doesNotMatch(m.text, /Erika/); // Adresse noch unbestätigt: kein selbst eingegebener Text in der Mail
  assert.equal(m.attachments, undefined);
  for (const t of ["09:45", "10:00", "10:15"]) assert.equal(free(t), false, t);
  assert.equal(free("09:30"), true);
  assert.equal(free("10:30"), true);
});

test("Gehaltener oder bestätigter Zeitraum ist nicht doppelt buchbar", async () => {
  assert.deepEqual(await book(), OK);
  assert.deepEqual(await book({ email: "x@example.org" }), { ok: false, error: "taken" });
  assert.deepEqual(await book({ email: "y@example.org", time: "10:15" }), { ok: false, error: "taken" });
  assert.deepEqual(await book({ email: "z@example.org", type: "beratung", time: "09:30" }), { ok: false, error: "taken" });
  assert.deepEqual(await book({ email: "w@example.org", time: "10:30" }), OK);
});

test("Server-Validierung: Zeit außerhalb der Regeln wird abgelehnt (Sonntag, zu kurzfristig, Raster)", async () => {
  assert.deepEqual(await book({ date: "2027-01-10" }), { ok: false, error: "taken" });
  assert.deepEqual(await book({ date: "2027-01-05", time: "08:00" }), { ok: false, error: "taken" });
  assert.deepEqual(await book({ date: "2027-01-05", time: "09:00", email: "v@example.org" }), OK);
  assert.deepEqual(await book({ time: "10:07" }), { ok: false, error: "taken" });
  const bad = await book({ email: "kein-mail", privacy: false, type: "x" });
  assert.equal((bad as { error: string }).error, "invalid");
  assert.equal(outbox().length, 1);
});

test("Bestätigung: Status, .ics und Anrufhinweis an den Kunden, Daten und zwei Links an das Büro", async () => {
  const { customer, office } = await confirmed({ comment: "Bitte nachmittags" });
  assert.equal(customer.to, "erika@example.org");
  assert.match(customer.subject, /^Ihr Termin ist bestätigt:/);
  assert.match(customer.text, /Wir rufen Sie zum vereinbarten Zeitpunkt unter der angegebenen Nummer an\. Wünschen Sie ein Videogespräch oder einen Termin im Büro \(Sessendrupweg 54, 48161 Münster\), antworten Sie einfach auf diese E-Mail\./);
  assert.equal(customer.attachments?.[0].filename, "termin.ics");
  const ics = icsOf(customer);
  assert.match(ics, /DTSTART:20270112T090000Z/); // 10:00 MEZ = 09:00 UTC
  assert.match(ics, /DTEND:20270112T091500Z/);
  assert.match(ics, /\r\n/);
  assert.equal(office.to, OFFICE);
  assert.equal(office.replyTo, "erika@example.org");
  assert.match(office.text, /Erika Muster/);
  assert.match(office.text, /\+49 251 123456/);
  assert.match(office.text, /Bitte nachmittags/);
  assert.match(office.text, /Art: Kurzgespräch \(15 Min\.\)/);
  assert.doesNotMatch(office.text, /Bestätigen:|Ablehnen:/);
  assert.ok(tokenIn(office.text, "Verschieben") && tokenIn(office.text, "Absagen"));
  assert.ok(!office.subject.includes("Erika"));
  // bleibt auch nach Ablauf der 30 Minuten belegt
  assert.equal(free("10:00", now + 5 * 3_600_000), false);
});

test("Zweiter Klick auf den Link: nichts passiert, keine weiteren E-Mails", async () => {
  const { token } = await confirmed();
  assert.equal((await service.confirmByToken(token, now + 2 * MIN)).state, "already");
  assert.equal((await service.confirmByToken(token, now + 90 * MIN)).state, "already"); // auch nach Ablauf des Links
  assert.equal(outbox().length, 0);
});

test("Anzeige der Seite allein bestätigt nichts", async () => {
  await book();
  const token = lastToken();
  assert.equal(service.previewConfirm(token, now + MIN).state, "pending");
  assert.equal(service.previewConfirm(token, now + MIN).state, "pending");
  assert.equal(outbox().length, 1);
});

test("Verfall nach 30 Minuten: Zeit wird wieder angeboten, Link zeigt 'abgelaufen'", async () => {
  await book();
  const token = lastToken();
  outbox().length = 0;
  assert.equal(free("10:00", now + 29 * MIN), false);
  assert.equal(free("10:00", now + 31 * MIN), true); // ohne Wartungslauf, allein durch die Slot-Berechnung
  assert.equal((await service.confirmByToken(token, now + 31 * MIN)).state, "expired");
  assert.equal((await service.runMaintenance(now + 31 * MIN)).expired, 1);
  assert.equal((await service.confirmByToken(token, now + 32 * MIN)).state, "expired");
  assert.equal(outbox().length, 0);
});

test("Nach dem Verfall von jemand anderem gebucht: alter Link bestätigt nicht", async () => {
  await book();
  const old = lastToken();
  assert.deepEqual(await book({ email: "zweite@example.org" }, now + 31 * MIN), OK);
  const second = lastToken();
  assert.equal((await service.confirmByToken(old, now + 32 * MIN)).state, "expired");
  assert.equal((await service.confirmByToken(second, now + 32 * MIN)).state, "ok");
  // selbst mit noch gültiger Reservierung: kein zweiter bestätigter Termin für dieselbe Zeit
  assert.equal(store.confirmHold(verifyIdOf(old), now + 20 * MIN), "taken");
});

function verifyIdOf(token: string) {
  return token.split(".")[0];
}

test("Limit: höchstens 2 offene Reservierungen je E-Mail-Adresse", async () => {
  assert.deepEqual(await book({ time: "09:00" }), OK);
  assert.deepEqual(await book({ time: "11:00", email: "ERIKA@example.org" }), OK);
  assert.deepEqual(await book({ time: "12:00" }), { ok: false, error: "too_many" });
  assert.deepEqual(await book({ time: "12:00" }, now + 31 * MIN), OK); // nach Verfall wieder möglich
});

test("Limit: höchstens 2 offene Reservierungen je IP; Bestätigung gibt den Platz zurück; IP wird nicht im Klartext gespeichert", async () => {
  const ip = "203.0.113.7";
  assert.deepEqual(await book({ time: "09:00", email: "a@example.org" }, now, ip), OK);
  const first = lastToken();
  const row = store.getTermin(verifyIdOf(first))!;
  assert.ok(row.ip_hash && !row.ip_hash.includes(ip));
  assert.deepEqual(await book({ time: "11:00", email: "b@example.org" }, now, ip), OK);
  assert.deepEqual(await book({ time: "12:00", email: "c@example.org" }, now, ip), { ok: false, error: "too_many" });
  assert.deepEqual(await book({ time: "12:00", email: "d@example.org" }, now, "198.51.100.2"), OK);
  await service.confirmByToken(first, now + MIN);
  assert.equal(store.getTermin(row.id)!.ip_hash, "");
  assert.deepEqual(await book({ time: "15:00", email: "c@example.org" }, now + MIN, ip), OK);
});

test("Begrenzung der Anfragehäufigkeit je Schlüssel", async () => {
  const { rateLimited } = await import("./rateLimit.ts");
  for (let i = 0; i < 5; i++) assert.equal(rateLimited("t:1", 5, 10 * MIN, now + i), false);
  assert.equal(rateLimited("t:1", 5, 10 * MIN, now + 10), true);
  assert.equal(rateLimited("t:2", 5, 10 * MIN, now + 10), false);
  assert.equal(rateLimited("t:1", 5, 10 * MIN, now + 11 * MIN), false);
});

test("Absagen: Entschuldigung mit Link zur neuen Wahl, Zeit wieder buchbar, nur einmal", async () => {
  const { token, office } = await confirmed();
  const cancel = tokenIn(office.text, "Absagen");
  assert.deepEqual(await service.decideByToken(cancel, "", now + 5 * MIN), { ok: true, status: "abgesagt" });
  const m = outbox()[0];
  assert.equal(m.to, "erika@example.org");
  assert.match(m.text, /entschuldigen/);
  assert.match(m.text, /https:\/\/tonn-versicherung\.de\/termin\n/);
  assert.equal(free("10:00", now + 5 * MIN), true);
  assert.deepEqual(await service.decideByToken(cancel, "", now + 6 * MIN), { ok: false, error: "already_decided" });
  assert.deepEqual(await service.decideByToken(tokenIn(office.text, "Verschieben"), "", now + 6 * MIN), { ok: false, error: "already_decided" });
  assert.equal((await service.confirmByToken(token, now + 6 * MIN)).state, "inactive");
  assert.equal(outbox().length, 1);
});

test("Verschieben: Bitte um neue Zeit (Hinweis optional), Zeit wieder buchbar", async () => {
  const { office } = await confirmed({ locale: "en" });
  assert.deepEqual(await service.decideByToken(tokenIn(office.text, "Verschieben"), "Thursday afternoon would work.", now + 5 * MIN), { ok: true, status: "verschoben" });
  const m = outbox()[0];
  assert.match(m.subject, /new time/);
  assert.match(m.text, /\/en\/termin/);
  assert.match(m.text, /Thursday afternoon would work\./);
  assert.equal(free("10:00", now + 5 * MIN), true);
});

test("Links: manipuliert, abgelaufen, falsche Rolle", async () => {
  const good = createToken("A".repeat(24), "kunde", now + 1000);
  assert.equal(verifyToken(good, now).ok, true);
  assert.equal((verifyToken(good, now + 5000) as { reason: string }).reason, "expired");
  assert.deepEqual(verifyToken(good.replace("kunde", "absagen"), now), { ok: false, reason: "signature" });
  assert.deepEqual(verifyToken(good.slice(0, -2) + "xx", now), { ok: false, reason: "signature" });
  assert.deepEqual(verifyToken("müll", now), { ok: false, reason: "format" });
  assert.equal((await service.confirmByToken(good, now)).state, "invalid"); // gültige Signatur, aber kein solcher Termin
  const { token, office } = await confirmed();
  assert.deepEqual(await service.decideByToken(token, "", now + 2 * MIN), { ok: false, error: "invalid_link" }); // Kundenlink darf nicht absagen
  assert.equal((await service.confirmByToken(tokenIn(office.text, "Absagen"), now + 2 * MIN)).state, "invalid");
  assert.deepEqual(await service.decideByToken(tokenIn(office.text, "Absagen"), "", zonedToUtc("2027-01-13", "09:00", TZ)), { ok: false, error: "expired_link" }); // Termin vorbei
});

test("Mails in der Sprache der Seite (EN, RU)", async () => {
  await book({ locale: "en", email: "en@example.org" });
  const en = lastToken("Confirm appointment");
  await book({ locale: "ru", email: "ru@example.org", time: "12:00" });
  const ru = lastToken("Подтвердить встречу");
  assert.deepEqual(outbox().map((m) => m.subject), ["Please confirm your appointment", "Пожалуйста, подтвердите вашу встречу"]);
  outbox().length = 0;
  assert.equal((await service.confirmByToken(en, now + MIN)).locale, "en");
  assert.equal((await service.confirmByToken(ru, now + MIN)).locale, "ru");
  assert.match(outbox()[0].subject, /appointment is confirmed/);
  assert.match(outbox()[2].subject, /подтверждена/);
});

test("Beratungsgespräch 45 Minuten: Raster, E-Mail und .ics", async () => {
  assert.deepEqual(Object.keys(MEETING_TYPES), ["kurz", "beratung"]);
  const s = service.getSlots("beratung", now)!;
  assert.ok(s.days["2027-01-12"].includes("19:15"));
  assert.ok(!s.days["2027-01-12"].includes("19:30"));
  assert.ok(s.days["2027-01-16"].includes("12:15")); // Samstag, danach Mittagspause
  assert.ok(!s.days["2027-01-16"].includes("12:30"));
  const { customer, office } = await confirmed({ type: "beratung" });
  assert.match(customer.text, /Beratungsgespräch, 45 Minuten/);
  assert.match(office.text, /45 Minuten/);
  assert.match(icsOf(customer), /DTEND:20270112T094500Z/);
});

test("Erinnerung am Vortag um 09:00: genau einmal, nur für bestätigte Termine", async () => {
  await book({ email: "offen@example.org", time: "15:00" });
  await confirmed();
  const due = zonedToUtc("2027-01-11", "09:00", TZ);
  assert.equal((await service.runMaintenance(due - 60_000)).reminded, 0);
  assert.equal((await service.runMaintenance(due)).reminded, 1);
  assert.equal((await service.runMaintenance(due + 3_600_000)).reminded, 0);
  assert.equal(outbox().length, 1);
  assert.match(outbox()[0].subject, /Erinnerung/);
});

test("Löschung nach 12 Monaten", async () => {
  await book();
  assert.equal((await service.runMaintenance(now + 360 * 86_400_000)).purged, 0);
  assert.equal((await service.runMaintenance(now + 400 * 86_400_000)).purged, 1);
});

test("Slots: nur bekannte Terminarten", () => {
  assert.equal(service.getSlots("quatsch", now), null);
  assert.equal(service.getSlots("__proto__", now), null);
  assert.ok(Object.keys(service.getSlots("beratung", now)!.days).length > 40);
});
