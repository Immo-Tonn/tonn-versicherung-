import { test } from "node:test";
import assert from "node:assert/strict";
import { buildContactMail } from "./mail.ts";

const input = { topic: "Private Krankenversicherung", name: "Max <b>Muster</b>", email: "max@example.org", replyVia: "E-Mail", phone: "", message: "Hallo <script>alert(1)</script>" };

test("Betreff und Zeilen enthalten Ziel und Angebotsregion", () => {
  const m = buildContactMail(input, "de", { topic: "pkv", intent: "offer-review", city: "duesseldorf", source: "pkv-duesseldorf" });
  assert.match(m.subject, /Kontaktanfrage: Private Krankenversicherung/);
  assert.match(m.text, /Düsseldorf/);
  assert.match(m.text, /pkv-duesseldorf|Düsseldorf/);
});

test("HTML aus Name, Nachricht und Kontext wird maskiert", () => {
  const m = buildContactMail(input, "de", { topic: "pkv", source: "<img src=x>" });
  assert.ok(!m.html.includes("<script>"));
  assert.ok(!m.html.includes("<b>Muster"));
  assert.ok(!m.html.includes("<img"));
});

test("fehlender oder ungültiger Kontext: Mail wird trotzdem gebaut", () => {
  const m = buildContactMail(input, "ru", undefined);
  assert.match(m.subject, /^Kontaktanfrage: /);
  assert.match(m.text, /Russisch/);
});

test("Kontext eines anderen Themas wird verworfen", () => {
  const m = buildContactMail({ ...input, topic: "Berufsunfähigkeit" }, "de", { topic: "pkv", intent: "offer-review", city: "duesseldorf" });
  assert.ok(!m.text.includes("Düsseldorf"));
  assert.ok(!/ – /.test(m.subject));
});
