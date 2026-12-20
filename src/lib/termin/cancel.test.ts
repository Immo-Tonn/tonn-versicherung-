// Absage durch den Kunden (Signatur, einmalig, bis zum Beginn) und Erinnerung am Vortag um 09:00.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

process.env.TERMIN_DB_PATH = ":memory:";
process.env.TERMIN_MAIL_MODE = "test";
process.env.TERMIN_SECRET = "test-secret-test-secret-test-secret-0123";

const store = await import("./store.ts");
const service = await import("./service.ts");
const { createToken } = await import("./token.ts");
const { zonedToUtc } = await import("./slots.ts");
const { outbox } = await import("./mail.ts");

const at = (date: string, time: string) => zonedToUtc(date, time, "Europe/Berlin");
const now = at("2027-01-04", "09:00");
const day = "2027-01-12"; // Dienstag
const start = at(day, "10:00");

beforeEach(() => {
  store.closeStore();
  outbox().length = 0;
});

async function booked(locale = "de", when = now) {
  await service.submitBooking({ type: "kurz", date: day, time: "10:00", name: "Erika", phone: "0251 123456", email: "e@example.org", comment: "", privacy: true, locale }, when);
  await service.confirmByToken(/bestaetigen\?t=([\w.-]+)/.exec(outbox()[0].text)![1], when);
  const mail = outbox()[1];
  outbox().length = 0;
  return { mail, token: /\/termin\/absagen\?t=([\w.-]+)/.exec(mail.text)![1] };
}
const only = () => store.listTermine(0, at("2028-01-01", "00:00"), now, true)[0];

test("Link steht in der Bestätigung (DE/EN/RU) und Öffnen sagt nichts ab", async () => {
  for (const [locale, label] of [["de", "Termin absagen"], ["en", "Cancel appointment"], ["ru", "Отменить встречу"]]) {
    store.closeStore();
    outbox().length = 0;
    const { mail, token } = await booked(locale);
    assert.ok(mail.text.includes(`${label}: https://`), locale);
    assert.ok(mail.html!.includes(`>${label}</a>`), locale);
    const preview = service.previewCancel(token, now);
    assert.equal(preview.state, "open");
    assert.equal(preview.locale, locale);
    assert.equal(only().status, "bestaetigt");
  }
});

test("Absage macht den Zeitraum wieder buchbar, informiert Kunde und Büro und wirkt genau einmal", async () => {
  const { token } = await booked();
  assert.ok(!service.getSlots("kurz", now)!.days[day].includes("10:00"));
  assert.equal((await service.cancelByToken(token, now)).state, "ok");
  assert.equal(only().status, "abgesagt");
  assert.equal(only().cancelled_by, "kunde");
  assert.ok(service.getSlots("kurz", now)!.days[day].includes("10:00"));
  assert.deepEqual(outbox().map((m) => m.to).sort(), ["andreas@tonn-versicherung.de", "e@example.org"]);
  const customer = outbox().find((m) => m.to === "e@example.org")!;
  assert.match(customer.subject, /Absage ist eingegangen/);
  assert.match(customer.text, /\/termin\n/);
  assert.equal((await service.cancelByToken(token, now)).state, "already");
  assert.equal(outbox().length, 2);
});

test("falsche, veränderte oder fremde Links werden abgelehnt; nach Beginn ist keine Absage mehr möglich", async () => {
  const { token } = await booked();
  const id = only().id;
  for (const bad of ["", "x", `${token}x`, token.replace(".storno.", ".absagen."), createToken(id, "kunde", start), createToken(id, "absagen", start)])
    assert.equal((await service.cancelByToken(bad, now)).state, "invalid", bad);
  // ein Absagelink des Kunden öffnet nicht die Büro-Aktionen
  assert.deepEqual(await service.decideByToken(token, "", now), { ok: false, error: "invalid_link" });
  assert.equal(service.previewCancel(token, start - 60_000).state, "open");
  assert.equal((await service.cancelByToken(token, start)).state, "started");
  assert.equal((await service.cancelByToken(token, start + 3_600_000)).state, "started");
  assert.equal(only().status, "bestaetigt");
  assert.equal(outbox().length, 0);
});

test("vom Büro abgesagt: der Kundenlink meldet 'nicht mehr aktiv'", async () => {
  const { token } = await booked();
  await service.officeDecide(only().id, "abgesagt", "", now);
  assert.equal((await service.cancelByToken(token, now)).state, "inactive");
});

const enter = (date: string, time: string, when = now, email = "k@example.org") => service.manualEntry({ date, time, name: "K", email }, when);
const reminders = () => outbox().filter((m) => m.subject.startsWith("Erinnerung"));

test("Erinnerung am Vortag um 09:00 deutscher Zeit, mit Absagelink, genau einmal", async () => {
  await enter(day, "18:00");
  assert.equal((await service.runMaintenance(at("2027-01-11", "08:59"))).reminded, 0);
  assert.equal((await service.runMaintenance(at("2027-01-11", "09:00"))).reminded, 1);
  assert.match(reminders()[0].text, /\/termin\/absagen\?t=/);
  assert.equal((await service.runMaintenance(at("2027-01-11", "09:10"))).reminded, 0);
});

test("09:00 gilt auch über die Zeitumstellung", () => {
  assert.equal(new Date(store.reminderAt(at("2027-03-29", "10:00"))).toISOString(), "2027-03-28T07:00:00.000Z");
  assert.equal(new Date(store.reminderAt(at("2027-11-01", "10:00"))).toISOString(), "2027-10-31T08:00:00.000Z");
});

test("zwei gleichzeitige Läufe senden nur eine Erinnerung; nach Sendefehler wird erneut versucht", async () => {
  await enter(day, "18:00");
  outbox().length = 0;
  const [a, b] = await Promise.all([service.runMaintenance(at("2027-01-11", "09:00")), service.runMaintenance(at("2027-01-11", "09:00"))]);
  assert.equal(a.reminded + b.reminded, 1);
  assert.equal(reminders().length, 1);
  const id = only().id;
  assert.equal(store.claimReminder(id, now), false);
  store.releaseReminder(id);
  assert.equal(store.claimReminder(id, now), true);
  store.releaseReminder(id);
  process.env.TERMIN_MAIL_MODE = "live"; // ohne Zugang schlägt der Versand fehl
  const key = process.env.RESEND_API_KEY;
  delete process.env.RESEND_API_KEY;
  const error = console.error;
  console.error = () => {};
  assert.equal((await service.runMaintenance(at("2027-01-11", "09:00"))).reminded, 0);
  console.error = error;
  process.env.TERMIN_MAIL_MODE = "test";
  if (key) process.env.RESEND_API_KEY = key;
  assert.equal((await service.runMaintenance(at("2027-01-11", "09:10"))).reminded, 1);
});

test("kurzfristig eingetragen: Erinnerung beim nächsten Lauf, solange der Termin nicht begonnen hat", async () => {
  await enter(day, "15:00", at(day, "08:00")); // am selben Tag
  assert.equal((await service.runMaintenance(at(day, "08:10"))).reminded, 1);
  store.closeStore();
  await enter(day, "15:00", at(day, "08:00"));
  assert.equal((await service.runMaintenance(at(day, "15:00"))).reminded, 0); // schon begonnen
});

test("keine Erinnerung ohne Bestätigung, nach Absage oder ohne E-Mail", async () => {
  await service.submitBooking({ type: "kurz", date: day, time: "14:00", name: "Offen", phone: "0251 123456", email: "o@example.org", comment: "", privacy: true, locale: "de" }, now);
  await enter(day, "10:00");
  await service.officeDecide(store.listTermine(start, start + 60_000, now)[0].id, "abgesagt", "", now);
  await enter(day, "11:00", now, "");
  store.getDb().prepare("UPDATE termin SET hold_until = ? WHERE status = 'wartet_auf_bestaetigung'").run(at("2027-02-01", "00:00"));
  assert.equal((await service.runMaintenance(at("2027-01-11", "09:00"))).reminded, 0);
});
