// Testdaten (npm run dev:seed): Schutz vor falschem Ziel, Inhalt und Anzeige.
import assert from "node:assert/strict";
import { test } from "node:test";

process.env.TERMIN_DB_PATH = ":memory:";

const { seedDemo, seedTarget } = await import("./seed.ts");
const store = await import("./store.ts");
const week = await import("./week.ts");
const { zonedToUtc } = await import("./slots.ts");

const now = zonedToUtc("2027-01-08", "10:15", "Europe/Berlin"); // Freitag

test("nur lokale Datenbank im Ordner .data, nie in der Produktion", () => {
  assert.equal(seedTarget({}, "/p"), "/p/.data/termin.sqlite");
  assert.equal(seedTarget({ TERMIN_DB_PATH: "/p/.data/admin.sqlite" }, "/p"), "/p/.data/admin.sqlite");
  for (const path of ["/data/termin.sqlite", ".data", ".data/../x.sqlite", "../anderes/.data/x.sqlite"])
    assert.throws(() => seedTarget({ TERMIN_DB_PATH: path }, "/p"), /Abbruch/, path);
  assert.throws(() => seedTarget({ NODE_ENV: "production" }, "/p"), /Produktion/);
});

test("6 Termine und 2 Sperren in allen Auswahlen; ein zweiter Lauf verdoppelt nichts und lässt echte Einträge stehen", () => {
  store.createManual({ start_utc: zonedToUtc("2027-01-20", "10:00", "Europe/Berlin"), minutes: 30, type: "", name: "Echt", phone: "", email: "", comment: "" }, now);
  assert.deepEqual(seedDemo(now), { termine: 6, blocks: 2 });
  seedDemo(now);
  assert.equal(week.filterTermine("alle", now).length, 6); // 5 kommende Testtermine und der echte
  assert.equal(week.filterTermine("heute", now).length, 1);
  assert.equal(week.filterTermine("vergangen", now).length, 1);
  assert.ok(week.filterTermine("alle", now).some((t) => t.name === "Echt"));
  assert.equal(week.upcomingBlocks(now).length, 2);
  assert.equal(store.unsentMails(now).length, 0);
  assert.equal(store.dueReminders(now).length, 0);
});
