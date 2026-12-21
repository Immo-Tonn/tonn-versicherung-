// Benachrichtigungen: anmelden/abmelden, Versand bei Bestätigung und Absage, tote Anmeldungen löschen.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

process.env.TERMIN_DB_PATH = ":memory:";
process.env.TERMIN_MAIL_MODE = "test";
process.env.TERMIN_SECRET = "test-secret-test-secret-test-secret-0123";
Object.assign(process.env, { VAPID_PUBLIC_KEY: "pub", VAPID_PRIVATE_KEY: "priv", VAPID_SUBJECT: "mailto:test@example.org" });

const push = await import("./push.ts");
const store = await import("../termin/store.ts");
const service = await import("../termin/service.ts");
const auth = await import("../admin/auth.ts");
const { saveUser } = await import("../admin/account.ts");
const { zonedToUtc } = await import("../termin/slots.ts");
const { outbox } = await import("../termin/mail.ts");

const now = zonedToUtc("2027-01-04", "09:00", "Europe/Berlin");
const sub = (name: string, host = "fcm.googleapis.com") => ({ endpoint: `https://${host}/send/${name}`, keys: { p256dh: "B".repeat(87), auth: "a".repeat(22) } });
let sent: { endpoint: string; message: { title: string; body: string; url: string } }[] = [];
let status: Record<string, number> = {};

beforeEach(async () => {
  store.closeStore();
  outbox().length = 0;
  sent = [];
  status = {};
  push.setPushSender(async (s, payload) => {
    const code = status[s.endpoint];
    if (code) throw Object.assign(new Error("nein"), { statusCode: code });
    sent.push({ endpoint: s.endpoint, message: JSON.parse(payload!) });
    return { statusCode: 201 };
  });
  await saveUser(store.getDb(), "andreas@example.org", "ein-gutes-passwort", now);
  await saveUser(store.getDb(), "natalia@example.org", "ein-gutes-passwort", now);
});

const count = () => Number((store.getDb().prepare("SELECT COUNT(*) AS n FROM push_subscription").get() as { n: number }).n);

test("anmelden und abmelden je Gerät; fremde Adressen werden abgelehnt", () => {
  assert.ok(push.saveSubscription(1, sub("a"), now));
  assert.ok(push.saveSubscription(1, sub("a"), now)); // doppelt zählt nicht
  assert.ok(push.saveSubscription(2, sub("b", "web.push.apple.com"), now));
  assert.equal(count(), 2);
  for (const bad of [null, {}, sub("x", "example.org"), sub("x", "127.0.0.1"), { ...sub("x"), endpoint: "http://fcm.googleapis.com/x" }, { ...sub("x"), keys: { p256dh: "kurz", auth: "x" } }, sub("x", "fcm.googleapis.com.example.org")])
    assert.equal(push.saveSubscription(1, bad, now), false, JSON.stringify(bad));
  assert.equal(push.removeSubscription(2, sub("a").endpoint), false); // nicht das Gerät eines anderen
  assert.ok(push.hasSubscription(1, sub("a").endpoint));
  assert.ok(push.removeSubscription(1, sub("a").endpoint));
  assert.equal(count(), 1);
});

test("Bestätigung und Absage durch den Kunden benachrichtigen beide; Eintrag von Hand nicht", async () => {
  push.saveSubscription(1, sub("andreas"), now);
  push.saveSubscription(2, sub("natalia"), now);
  await service.manualEntry({ date: "2027-01-13", time: "10:00", name: "Hand" }, now);
  assert.equal(sent.length, 0);
  await service.submitBooking({ type: "beratung", date: "2027-01-12", time: "10:00", name: "Erika Muster", phone: "0251 123456", email: "e@example.org", comment: "geheim", privacy: true, locale: "de" }, now);
  assert.equal(sent.length, 0); // erst mit der Bestätigung
  await service.confirmByToken(/bestaetigen\?t=([\w.-]+)/.exec(outbox()[0].text)![1], now);
  assert.equal(sent.length, 2);
  assert.equal(sent[0].message.title, "Neuer Termin");
  assert.equal(sent[0].message.body, "Beratungsgespräch · Di., 12.01., 10:00 Uhr · Erika Muster");
  assert.equal(sent[0].message.url, "/admin/tag?d=2027-01-12");
  const link = /absagen\?t=([\w.-]+)/.exec(outbox()[1].text)![1];
  await service.cancelByToken(link, now);
  assert.equal(sent.length, 4);
  assert.equal(sent[3].message.title, "Termin abgesagt");
  await service.cancelByToken(link, now);
  assert.equal(sent.length, 4);
});

test("tote Anmeldungen (404/410) werden gelöscht, andere Fehler nicht", async () => {
  for (const n of ["a", "b", "c", "d"]) push.saveSubscription(1, sub(n), now);
  status = { [sub("a").endpoint]: 404, [sub("b").endpoint]: 410, [sub("c").endpoint]: 500 };
  assert.deepEqual(await push.sendPush({ title: "t", body: "b", url: "/admin" }), { sent: 1, removed: 2 });
  assert.equal(count(), 2);
});

test("ohne VAPID-Schlüssel wird nichts versendet; Passwortwechsel entfernt die Geräte des Kontos", async () => {
  push.saveSubscription(1, sub("a"), now);
  push.saveSubscription(2, sub("b"), now);
  const key = process.env.VAPID_PRIVATE_KEY;
  delete process.env.VAPID_PRIVATE_KEY;
  assert.deepEqual(await push.sendPush({ title: "t", body: "b", url: "/admin" }), { sent: 0, removed: 0 });
  process.env.VAPID_PRIVATE_KEY = key;
  assert.ok(await auth.changePassword(1, "ein-gutes-passwort", "noch-ein-passwort", "token", now));
  assert.equal(count(), 1);
});
