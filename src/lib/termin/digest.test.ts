// Sammelmail an Andreas Tonn: 17:00 Termine von morgen, 08:00 Termine von heute, ohne Termine keine Mail, je Tag nur einmal.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

process.env.TERMIN_DB_PATH = ":memory:";
process.env.TERMIN_MAIL_MODE = "test";
process.env.TERMIN_SECRET = "test-secret-test-secret-test-secret-0123";

const store = await import("./store.ts");
const service = await import("./service.ts");
const { zonedToUtc } = await import("./slots.ts");
const { outbox } = await import("./mail.ts");

const at = (date: string, time: string) => zonedToUtc(date, time, "Europe/Berlin");
const creation = at("2027-01-04", "09:00");
const tuesday = "2027-01-12";

beforeEach(() => {
  store.closeStore();
  outbox().length = 0;
});

const manual = (time: string, extra = {}) => service.manualEntry({ date: tuesday, time, name: "Erika Muster", phone: "0251 123456", minutes: 45, type: "beratung", note: "Unterlagen mitbringen", ...extra }, creation);

test("ohne Termine wird nichts gesendet", async () => {
  assert.equal(await service.sendDigests(at("2027-01-11", "17:00")), 0);
  assert.equal(await service.sendDigests(at(tuesday, "08:00")), 0);
  assert.equal(outbox().length, 0);
});

test("17:00 am Vortag: Termine von morgen, einmal; vorher nichts", async () => {
  await manual("10:00");
  await manual("14:30", { name: "Max Beispiel" });
  assert.equal(await service.sendDigests(at("2027-01-11", "16:59")), 0);
  assert.equal(await service.sendDigests(at("2027-01-11", "17:00")), 1);
  assert.equal(outbox().length, 1);
  const m = outbox()[0];
  assert.equal(m.to, "andreas@tonn-versicherung.de");
  assert.match(m.subject, /Termine morgen: 2 Termine/);
  assert.ok(m.text.includes("10:00–10:45 Uhr") && m.text.includes("14:30–15:15 Uhr"));
  assert.ok(m.text.includes("Erika Muster") && m.text.includes("Notiz: Unterlagen mitbringen"));
  assert.ok(m.text.includes("/admin/tag?d=2027-01-12"));
  assert.equal(await service.sendDigests(at("2027-01-11", "17:10")), 0); // nicht noch einmal
  assert.equal(outbox().length, 1);
});

test("08:00 am Tag selbst: Termine von heute; nachgeholt nur bis 13:00", async () => {
  await manual("10:00");
  assert.equal(await service.sendDigests(at(tuesday, "07:59")), 0);
  assert.equal(await service.sendDigests(at(tuesday, "08:05")), 1);
  assert.match(outbox()[0].subject, /Termine heute: 1 Termin,/);
  store.closeStore();
  outbox().length = 0;
  await manual("10:00");
  assert.equal(await service.sendDigests(at(tuesday, "13:00")), 0); // Server war am Morgen aus: zu spät
});

test("abgesagte und noch nicht bestätigte Termine stehen nicht drin; leere Tage bleiben leer", async () => {
  await manual("10:00");
  const t = store.listTermine(0, at("2028-01-01", "00:00"), creation)[0];
  await service.officeDecide(t.id, "abgesagt", "", creation);
  assert.equal(await service.sendDigests(at("2027-01-11", "17:00")), 0);
  await manual("12:00"); // nach 17:00 des Vortags eingetragen: der Vorabend-Lauf war schon (leer) erledigt, der Morgen-Lauf meldet ihn
  assert.equal(await service.sendDigests(at("2027-01-11", "18:00")), 0);
  assert.equal(await service.sendDigests(at(tuesday, "08:00")), 1);
});

test("fehlgeschlagener Versand wird beim nächsten Lauf wiederholt", async () => {
  await manual("10:00");
  const prev = process.env.TERMIN_MAIL_MODE;
  process.env.TERMIN_MAIL_MODE = "live";
  delete process.env.RESEND_API_KEY;
  assert.equal(await service.sendDigests(at("2027-01-11", "17:00")), 0);
  process.env.TERMIN_MAIL_MODE = prev;
  assert.equal(await service.sendDigests(at("2027-01-11", "17:10")), 1);
});
