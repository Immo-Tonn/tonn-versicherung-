// Besuchs- und Anfragemeldungen: keine personenbezogenen Daten, Begrenzung, Bot-Filter, Testmodus.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { buildLeadMessage, notifyLead } from "./lead.ts";
import { buildVisitMessage, clean, cleanHost, cleanPath, describeBrowser, looksLikeBot, reportVisit } from "./report.ts";
import { resetTelegramLimits, sendTelegram } from "../notify/telegram.ts";

const NOW = new Date("2027-01-12T10:00:00Z");
const report = { events: [{ kind: "page" as const, value: "/", at: 0 }, { kind: "page" as const, value: "/termin", at: 12 }, { kind: "contact" as const, value: "Telefon", at: 40 }], part: "first" as const, hot: true, referrer: "google.com", locale: "de", viewport: "390x844", userAgent: "Safari · iOS", duration: 75 };

beforeEach(() => {
  resetTelegramLimits();
  delete process.env.TELEGRAM_BOT_TOKEN;
  delete process.env.TELEGRAM_CHAT_ID;
  delete process.env.TELEGRAM_DRY_RUN;
});

test("Besuchsmeldung: Seiten, Zeiten, Herkunft, Gerät; keine Personendaten", () => {
  const m = buildVisitMessage(report, NOW);
  assert.match(m, /^🔥 Визит на сайте tonn-versicherung\.de/);
  assert.ok(m.includes("Откуда: google.com") && m.includes("Страниц: 2") && m.includes("на сайте 1 мин 15 с"));
  assert.ok(m.includes("→ /termin") && m.includes("нажали: Telefon") && m.includes("Язык: de") && m.includes("Устройство: Safari · iOS · 390x844"));
  assert.ok(!/\d{3,}[ -]\d|@/.test(m.replace(/390x844|\d{1,2}:\d{2}|\d+\.\d+\.\d+/g, "")));
});

test("Säuberung: Query, Hash, Adressen und Steuerzeichen fliegen raus; Pfad nur mit Slash", () => {
  assert.equal(cleanPath("/kontakt?name=Erika&email=a@b.de#x"), "/kontakt");
  assert.equal(cleanPath("kontakt"), "");
  assert.equal(clean("schreibe an erika@example.org\nbitte", 80), "schreibe an [e-mail] bitte");
  assert.equal(clean("https://x.de/pfad?token=geheim", 80), "https://x.de/pfad");
  assert.equal(cleanHost("Google.COM"), "google.com");
  assert.equal(cleanHost("evil.com/pfad"), "");
});

test("Browser: nur Familie und System, Bots werden erkannt", () => {
  assert.equal(describeBrowser("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile Safari/604.1"), "Safari · iOS");
  assert.equal(describeBrowser("Mozilla/5.0 (Windows NT 10.0) Chrome/120 Safari/537.36 Edg/120"), "Edge · Windows");
  assert.ok(looksLikeBot("Googlebot/2.1") && looksLikeBot(null) && looksLikeBot("curl/8.0"));
  assert.ok(!looksLikeBot("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/17 Safari/605.1.15"));
});

test("Anfrage-Meldung: nur Thema und Herkunft, nie Name oder Kontaktdaten", () => {
  const m = buildLeadMessage({ kind: "kontakt", topic: "Private Krankenversicherung", intent: "consultation", city: "duesseldorf", source: "pkv-beamte", locale: "de" }, NOW);
  assert.ok(m.includes("📩 Новая заявка с формы") && m.includes("Тема: Private Krankenversicherung") && m.includes("Цель: консультация") && m.includes("Регион: Дюссельдорф") && m.includes("Со страницы: pkv-beamte"));
  assert.ok(m.includes("Подробности пришли на почту."));
  const evil = buildLeadMessage({ kind: "kontakt", topic: "PKV <b>Erika</b> erika@example.org\n0251 123" }, NOW);
  assert.ok(!evil.includes("@") && !evil.includes("<") && !evil.includes("\n0251"));
});

test("Versand: ohne Einstellungen nichts, Testmodus loggt, Begrenzung greift", async () => {
  assert.equal(await sendTelegram("lead", "Hallo"), false); // nichts eingestellt
  process.env.TELEGRAM_DRY_RUN = "1";
  const log = console.log;
  const lines: string[] = [];
  console.log = (...a: unknown[]) => void lines.push(a.join(" "));
  try {
    assert.equal(await sendTelegram("lead", "Hallo"), true);
    await notifyLead({ kind: "termin", type: "Kurzgespräch", when: "Dienstag, 12. Januar 2027, 10:00" });
    await reportVisit(report);
  } finally {
    console.log = log;
  }
  assert.equal(lines.length, 3);
  assert.ok(lines[1].includes("📅 Новая запись") && lines[1].includes("Вид встречи: Kurzgespräch"));
  // mit Token: Begrenzung (Anzahl der Aufrufe an Telegram)
  delete process.env.TELEGRAM_DRY_RUN;
  process.env.TELEGRAM_BOT_TOKEN = "test-token";
  process.env.TELEGRAM_CHAT_ID = "1";
  let calls = 0;
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async () => {
    calls++;
    return { ok: true } as Response;
  }) as typeof fetch;
  try {
    for (let i = 0; i < 40; i++) await sendTelegram("activity", `n${i}`);
  } finally {
    globalThis.fetch = realFetch;
  }
  assert.equal(calls, 25);
});
