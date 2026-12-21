import test from "node:test";
import assert from "node:assert/strict";
const { officeCc } = await import("./mail.ts");

test("TERMIN_NOTIFY_CC: gültige Adressen, Rest wird verworfen", () => {
  process.env.TERMIN_NOTIFY_CC = " a@example.com, kaputt ,b@example.org,";
  assert.deepEqual(officeCc(), ["a@example.com", "b@example.org"]);
  process.env.TERMIN_NOTIFY_CC = "";
  assert.equal(officeCc(), undefined);
  delete process.env.TERMIN_NOTIFY_CC;
  assert.equal(officeCc(), undefined);
});
