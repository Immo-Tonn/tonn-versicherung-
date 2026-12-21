import test from "node:test";
import assert from "node:assert/strict";
const { buildLeadMessage } = await import("../visit/lead.ts");

test("Telegram-Meldung zur Online-Terminbuchung: nur Art und Zeit, keine Personendaten", () => {
  const msg = buildLeadMessage({ kind: "termin", type: "Beratungsgespräch", when: "Montag, 28. Dezember 2026, 15:00 Uhr", locale: "de" });
  assert.match(msg, /Новая запись на онлайн-встречу/);
  assert.match(msg, /Beratungsgespräch/);
  assert.match(msg, /15:00 Uhr/);
  assert.doesNotMatch(msg, /@|\+49|Name/);
});
