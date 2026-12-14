import { test } from "node:test";
import assert from "node:assert/strict";
import { contactHref, parseContactContext, presetTopic, reconcileContext, summarize, contextFromBody, analyticsParams } from "./context.ts";

test("parse: bekannte Werte werden gelesen, unbekannte ignoriert", () => {
  const ctx = parseContactContext(new URLSearchParams("topic=pkv&audience=beamte&intent=offer-review&city=duesseldorf&source=pkv-duesseldorf&x=1&foo=<b>"));
  assert.deepEqual(ctx, { topic: "pkv", audience: "beamte", intent: "offer-review", city: "duesseldorf", source: "pkv-duesseldorf" });
  assert.deepEqual(parseContactContext(new URLSearchParams("topic=hack&intent=<script>&city=Berlin&source=evil")), {});
});

test("direkter Aufruf ohne Parameter: leerer Kontext, kein Thema vorgewählt", () => {
  const ctx = parseContactContext(new URLSearchParams(""));
  assert.deepEqual(ctx, {});
  assert.equal(presetTopic(ctx), "");
  assert.deepEqual(parseContactContext(null), {});
});

test("contactHref: feste Reihenfolge, Anker, kein Query ohne Kontext", () => {
  assert.equal(
    contactHref({ source: "pkv", city: "muenster", intent: "consultation", topic: "pkv" }),
    "/kontakt?topic=pkv&intent=consultation&city=muenster&source=pkv#formular",
  );
  assert.equal(contactHref({}), "/kontakt#formular");
});

test("Themenwechsel im Formular: Zielgruppe, Ziel und Ort verfallen, Herkunft bleibt", () => {
  const ctx = { topic: "pkv", audience: "beamte", intent: "offer-review", city: "duesseldorf", source: "pkv-duesseldorf" } as const;
  assert.deepEqual(reconcileContext(ctx, "Private Krankenversicherung"), ctx);
  const other = reconcileContext(ctx, "Berufsunfähigkeit");
  assert.equal(other.audience, undefined);
  assert.equal(other.intent, undefined);
  assert.equal(other.city, undefined);
  assert.equal(other.source, "pkv-duesseldorf");
  const cleared = reconcileContext(ctx, "");
  assert.equal(cleared.topic, undefined);
  assert.equal(cleared.audience, undefined);
});

test("summarize: sichere Beschriftungen aus der Allowlist", () => {
  const s = summarize({ topic: "pkv", audience: "beamte", intent: "offer-review", city: "duesseldorf" });
  assert.match(s.text, /Angebot prüfen/);
  assert.match(s.region, /Düsseldorf/);
});

test("Server: Kontext aus dem Body wird erneut geprüft und gegen das gesendete Thema abgeglichen", () => {
  const ctx = contextFromBody({ topic: "pkv", audience: "beamte", city: "<x>", source: "pkv-beamte" }, "Private Krankenversicherung");
  assert.deepEqual(ctx, { topic: "pkv", audience: "beamte", source: "pkv-beamte" });
  assert.deepEqual(contextFromBody("kein Objekt", "Private Krankenversicherung"), {});
});

test("analyticsParams enthält nur Allowlist-Schlüssel", () => {
  assert.deepEqual(analyticsParams({ topic: "pkv", name: "Max", email: "a@b.de" } as never), { topic: "pkv" });
});
