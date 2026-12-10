// Tests von Buchung, Entscheidung, Verfall, Erinnerung, Löschung. Datenbank im Speicher, E-Mails nur im Zwischenspeicher (nie echter Versand).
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

const TZ = "Europe/Berlin";
const now = zonedToUtc("2027-01-04", "09:00", TZ);
const base = { type: "kurz", date: "2027-01-12", time: "10:00", name: "Erika Muster", phone: "+49 251 123456", email: "erika@example.org", comment: "", privacy: true, locale: "de" };

beforeEach(() => {
  store.closeStore();
  outbox().length = 0;
});

const tokensFrom = (mailText: string) => Object.fromEntries([...mailText.matchAll(/(Bestätigen|Ablehnen|Anderen Zeitpunkt vorschlagen): \S+\/termin\/aktion\?t=(\S+)/g)].map((m) => [m[1], m[2]]));

test("Testmodus: es wird nie echt versendet", () => {
  assert.equal(mailMode(), "test");
});

test("Buchung: Anfrage gespeichert, Mail nur an Andreas Tonn mit drei Links, Zeitraum belegt", async () => {
  const r = await service.submitBooking(base, now);
  assert.deepEqual(r, { ok: true });
  assert.equal(outbox().length, 1);
  const m = outbox()[0];
  assert.equal(m.to, "andreas@tonn-versicherung.de");
  assert.equal(m.replyTo, "erika@example.org");
  assert.match(m.text, /Erika Muster/);
  const tk = tokensFrom(m.text);
  assert.deepEqual(Object.keys(tk).sort(), ["Anderen Zeitpunkt vorschlagen", "Ablehnen", "Bestätigen"].sort());
  assert.ok(!m.subject.includes("Erika")); // keine Namen im Betreff
  const slots = service.getSlots("kurz", now)!;
  assert.ok(!slots.days["2027-01-12"].includes("10:00"));
  assert.ok(!slots.days["2027-01-12"].includes("10:15")); // Pause
  assert.ok(!slots.days["2027-01-12"].includes("09:45")); // Pause davor
  assert.ok(slots.days["2027-01-12"].includes("09:30"));
  assert.ok(slots.days["2027-01-12"].includes("10:30"));
});

test("derselbe Zeitraum ist nicht doppelt buchbar, auch nicht mit Überschneidung/Pause", async () => {
  assert.deepEqual(await service.submitBooking(base, now), { ok: true });
  assert.deepEqual(await service.submitBooking({ ...base, email: "x@example.org" }, now), { ok: false, error: "taken" });
  assert.deepEqual(await service.submitBooking({ ...base, email: "y@example.org", time: "10:15" }, now), { ok: false, error: "taken" });
  assert.deepEqual(await service.submitBooking({ ...base, email: "z@example.org", type: "beratung", time: "09:30" }, now), { ok: false, error: "taken" });
  assert.deepEqual(await service.submitBooking({ ...base, email: "w@example.org", time: "10:30" }, now), { ok: true });
  assert.equal(outbox().length, 2);
});

test("Server-Validierung: Zeit außerhalb der Regeln wird abgelehnt (Sonntag, zu kurzfristig, Raster)", async () => {
  assert.deepEqual(await service.submitBooking({ ...base, date: "2027-01-10" }, now), { ok: false, error: "taken" }); // Sonntag
  assert.deepEqual(await service.submitBooking({ ...base, date: "2027-01-05", time: "08:00" }, now), { ok: false, error: "taken" }); // 23 h Vorlauf
  assert.deepEqual(await service.submitBooking({ ...base, date: "2027-01-05", time: "09:00", email: "v@example.org" }, now), { ok: true }); // genau 24 h
  assert.deepEqual(await service.submitBooking({ ...base, time: "10:07" }, now), { ok: false, error: "taken" });
  const bad = await service.submitBooking({ ...base, email: "kein-mail", privacy: false, type: "x" }, now);
  assert.equal(bad.ok, false);
  assert.equal((bad as { error: string }).error, "invalid");
  assert.equal(outbox().length, 1); // nur die gültige Buchung mit genau 24 Stunden Vorlauf
});

test("höchstens 3 offene Anfragen je E-Mail-Adresse", async () => {
  for (const time of ["10:00", "11:00", "12:00"]) assert.deepEqual(await service.submitBooking({ ...base, time }, now), { ok: true });
  assert.deepEqual(await service.submitBooking({ ...base, time: "13:00" }, now), { ok: false, error: "too_many" });
});

test("Bestätigen: Kunde erhält Mail mit .ics; zweiter Klick wird abgewiesen", async () => {
  await service.submitBooking(base, now);
  const tk = tokensFrom(outbox()[0].text);
  outbox().length = 0;
  const r = await service.decideByToken(tk["Bestätigen"], "", now + 3_600_000);
  assert.deepEqual(r, { ok: true, status: "bestaetigt" });
  assert.equal(outbox().length, 1);
  const c = outbox()[0];
  assert.equal(c.to, "erika@example.org");
  assert.match(c.subject, /bestätigt/);
  assert.equal(c.attachments?.[0].filename, "termin.ics");
  const ics = Buffer.from(c.attachments![0].content, "base64").toString();
  assert.match(ics, /DTSTART:20270112T090000Z/); // 10:00 MEZ = 09:00 UTC
  assert.match(ics, /DTEND:20270112T091500Z/);
  assert.match(ics, /\r\n/);
  assert.deepEqual(await service.decideByToken(tk["Ablehnen"], "", now + 3_600_000), { ok: false, error: "already_decided" });
  assert.deepEqual(await service.decideByToken(tk["Bestätigen"], "", now + 3_600_000), { ok: false, error: "already_decided" });
  const slots = service.getSlots("kurz", now)!;
  assert.ok(!slots.days["2027-01-12"].includes("10:00")); // bleibt belegt
});

test("Ablehnen gibt den Zeitraum wieder frei; Kunde bekommt Hinweis", async () => {
  await service.submitBooking(base, now);
  const tk = tokensFrom(outbox()[0].text);
  outbox().length = 0;
  assert.deepEqual(await service.decideByToken(tk["Ablehnen"], "", now + 60_000), { ok: true, status: "abgelehnt" });
  assert.equal(outbox()[0].to, "erika@example.org");
  assert.ok(service.getSlots("kurz", now)!.days["2027-01-12"].includes("10:00"));
});

test("Anderer Zeitpunkt: Vorschlag ist Pflicht und wird dem Kunden gesendet", async () => {
  await service.submitBooking(base, now);
  const tk = tokensFrom(outbox()[0].text);
  outbox().length = 0;
  assert.deepEqual(await service.decideByToken(tk["Anderen Zeitpunkt vorschlagen"], "  ", now + 60_000), { ok: false, error: "note_required" });
  assert.deepEqual(await service.decideByToken(tk["Anderen Zeitpunkt vorschlagen"], "Donnerstag, 14.01., 16:00 Uhr", now + 60_000), { ok: true, status: "alternativ" });
  assert.match(outbox()[0].text, /Donnerstag, 14\.01\., 16:00 Uhr/);
});

test("Verfall nach 72 Stunden: Zeitraum wird wieder angeboten, alter Link wirkt nicht mehr", async () => {
  await service.submitBooking(base, now);
  const tk = tokensFrom(outbox()[0].text);
  const later = now + 73 * 3_600_000;
  assert.ok(service.getSlots("kurz", later)!.days["2027-01-12"].includes("10:00"));
  assert.deepEqual(await service.decideByToken(tk["Bestätigen"], "", later), { ok: false, error: "expired_request" });
  assert.equal((await service.runMaintenance(later)).expired, 1);
});

test("Links: manipuliert, abgelaufen, fremde Aktion", async () => {
  const good = createToken("A".repeat(24), "bestaetigen", now + 1000);
  assert.equal(verifyToken(good, now).ok, true);
  assert.deepEqual(verifyToken(good, now + 5000), { ok: false, reason: "expired" });
  assert.deepEqual(verifyToken(good.replace("bestaetigen", "ablehnen"), now), { ok: false, reason: "signature" });
  assert.deepEqual(verifyToken(good.slice(0, -2) + "xx", now), { ok: false, reason: "signature" });
  assert.deepEqual(verifyToken("müll", now), { ok: false, reason: "format" });
  assert.deepEqual(verifyToken(undefined, now), { ok: false, reason: "format" });
  assert.deepEqual(await service.decideByToken(good, "", now), { ok: false, error: "invalid_link" }); // gültige Signatur, aber keine solche Anfrage
});

test("Erinnerung 24 Stunden vorher: genau einmal", async () => {
  await service.submitBooking(base, now);
  const tk = tokensFrom(outbox()[0].text);
  await service.decideByToken(tk["Bestätigen"], "", now + 60_000);
  outbox().length = 0;
  const start = zonedToUtc("2027-01-12", "10:00", TZ);
  assert.equal((await service.runMaintenance(start - 25 * 3_600_000)).reminded, 0); // zu früh
  assert.equal((await service.runMaintenance(start - 23 * 3_600_000)).reminded, 1);
  assert.equal((await service.runMaintenance(start - 22 * 3_600_000)).reminded, 0);
  assert.equal(outbox().length, 1);
  assert.match(outbox()[0].subject, /Erinnerung/);
});

test("Kunde erhält Mails in der Sprache der Seite (EN, RU)", async () => {
  await service.submitBooking({ ...base, locale: "en", email: "en@example.org" }, now);
  await service.submitBooking({ ...base, locale: "ru", email: "ru@example.org", time: "12:00" }, now);
  const [a, b] = outbox();
  const ta = tokensFrom(a.text);
  const tb = tokensFrom(b.text);
  outbox().length = 0;
  await service.decideByToken(ta["Bestätigen"], "", now + 1000);
  await service.decideByToken(tb["Bestätigen"], "", now + 1000);
  assert.match(outbox()[0].subject, /appointment is confirmed/);
  assert.match(outbox()[1].subject, /подтверждена/);
});

test("Löschung nach 12 Monaten", async () => {
  await service.submitBooking(base, now);
  assert.equal((await service.runMaintenance(now + 360 * 86_400_000)).purged, 0);
  assert.equal((await service.runMaintenance(now + 400 * 86_400_000)).purged, 1);
});

test("Slots ohne Termine: Gültigkeit der Terminart", () => {
  assert.equal(service.getSlots("quatsch", now), null);
  assert.equal(service.getSlots("__proto__", now), null);
  assert.ok(Object.keys(service.getSlots("beratung", now)!.days).length > 40);
});

test("Nur zwei Terminarten: Kurzgespräch 15 und Beratungsgespräch 45 Minuten (Konfiguration)", async () => {
  const { MEETING_TYPES } = await import("./config.ts");
  assert.deepEqual(Object.keys(MEETING_TYPES), ["kurz", "beratung"]);
  assert.equal(MEETING_TYPES.kurz.minutes, 15);
  assert.equal(MEETING_TYPES.beratung.minutes, 45);
  assert.equal(service.getSlots("beratung30", now), null); // alte Art gibt es nicht mehr
  assert.equal(service.getSlots("erstgespraech", now), null);
});

test("Beratungsgespräch dauert 45 Minuten: letzte Startzeit 19:15 werktags, 13:15 samstags; Ende in Mail und .ics", async () => {
  const s = service.getSlots("beratung", now)!;
  assert.ok(s.days["2027-01-12"].includes("19:15"));
  assert.ok(!s.days["2027-01-12"].includes("19:30"));
  assert.ok(s.days["2027-01-16"].includes("13:15")); // Samstag
  assert.ok(!s.days["2027-01-16"].includes("13:30"));
  assert.deepEqual(await service.submitBooking({ ...base, type: "beratung" }, now), { ok: true });
  assert.match(outbox()[0].text, /45 Minuten/);
  assert.match(outbox()[0].text, /Beratungsgespräch/);
  const tk = tokensFrom(outbox()[0].text);
  outbox().length = 0;
  await service.decideByToken(tk["Bestätigen"], "", now + 1000);
  const ics = Buffer.from(outbox()[0].attachments![0].content, "base64").toString();
  assert.match(ics, /DTSTART:20270112T090000Z/);
  assert.match(ics, /DTEND:20270112T094500Z/);
});

test("Keine Felder für Format, Sprache und Thema mehr (Mail an Andreas, Datensatz)", async () => {
  await service.submitBooking(base, now);
  const m = outbox()[0];
  assert.doesNotMatch(m.text, /Format:|Sprache:|Thema:/);
  assert.match(m.text, /Art: Kurzgespräch \(15 Min\.\)/);
  assert.match(m.text, /Termin: .*\(15 Minuten\)/);


});

test("Bestätigungsmail: Hinweis auf Anruf, Dauer, kein Formatfeld; Absagemail und Erinnerung ohne Format", async () => {
  await service.submitBooking(base, now);
  const tk = tokensFrom(outbox()[0].text);
  outbox().length = 0;
  await service.decideByToken(tk["Bestätigen"], "", now + 1000);
  const c = outbox()[0];
  assert.match(c.text, /Wir rufen Sie zum vereinbarten Zeitpunkt unter der angegebenen Nummer an\. Wünschen Sie ein Videogespräch oder einen Termin im Büro \(Sessendrupweg 54, 48161 Münster\), antworten Sie einfach auf diese E-Mail\./);
  assert.match(c.text, /Kurzgespräch, 15 Minuten/);
  assert.doesNotMatch(c.text, /Format|Telefon:|Video:/);
  // Erinnerung
  outbox().length = 0;
  await service.runMaintenance(zonedToUtc("2027-01-12", "10:00", TZ) - 23 * 3_600_000);
  assert.match(outbox()[0].text, /15 Minuten/);
  assert.doesNotMatch(outbox()[0].text, /Wir rufen Sie/);
});
