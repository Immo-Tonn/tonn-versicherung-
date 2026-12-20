import { test } from "node:test";
import assert from "node:assert/strict";
import { submitContact } from "./submit.ts";

const payload = { name: "Max", website: "", context: { topic: "pkv", intent: "consultation", source: "pkv" } } as const;
const respond = (status: number, body: unknown) => (async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;

test("Erfolg: Ereignis genau einmal mit Allowlist-Parametern", async () => {
  const calls: Record<string, string>[] = [];
  const r = await submitContact({ ...payload }, { fetch: respond(200, { ok: true }), track: (p) => calls.push(p) });
  assert.deepEqual(r, { ok: true });
  assert.deepEqual(calls, [{ topic: "pkv", intent: "consultation", source: "pkv" }]);
});

test("Serverfehler, Ablehnung, Netzwerkfehler: kein Ereignis", async () => {
  let n = 0;
  const track = () => void n++;
  assert.equal((await submitContact({ ...payload }, { fetch: respond(500, { ok: false }), track })).ok, false);
  assert.equal((await submitContact({ ...payload }, { fetch: respond(422, { ok: false, errors: { email: "x" } }), track })).ok, false);
  assert.equal((await submitContact({ ...payload }, { fetch: respond(200, { ok: false }), track })).ok, false);
  assert.equal((await submitContact({ ...payload }, { fetch: (async () => { throw new Error("offline"); }) as unknown as typeof fetch, track })).ok, false);
  assert.equal(n, 0);
});

test("Honeypot gefüllt: Erfolg gemeldet, aber nicht gezählt", async () => {
  let n = 0;
  await submitContact({ ...payload, website: "http://spam" }, { fetch: respond(200, { ok: true }), track: () => void n++ });
  assert.equal(n, 0);
});
