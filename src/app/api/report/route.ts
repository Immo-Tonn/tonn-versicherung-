import { NextResponse } from "next/server";
import { ACTIVITY_KINDS, clean, cleanHost, cleanPath, describeBrowser, looksLikeBot, reportVisit, type ActivityEvent, type ActivityKind } from "@/lib/visit/report";

// Nimmt die Besuchsmeldung des Browsers entgegen (siehe VisitNotifier) und gibt sie an das Telegram-Team weiter. Der Browser meldet nur nach Einwilligung
// in den Dienst „Besuchsstatistik“. Es werden keine personenbezogenen Daten angenommen oder weitergegeben: keine IP-Adresse, keine Namen, keine Formularinhalte.
// Die IP-Adresse dient nur der Begrenzung der Anfragen im Arbeitsspeicher und wird weder gespeichert noch weitergegeben.

const hits = new Map<string, { count: number; resetAt: number }>();
const MAX_HITS = 20;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_EVENTS = 40;
const MAX_BODY = 6000;
const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tonn-versicherung.de";
const LOCAL_DEV_ORIGIN = /^http:\/\/(([a-z0-9-]+\.)*localhost|127\.0\.0\.1)(:\d+)?$/;

function originOk(origin: string | null): boolean {
  if (!origin) return false; // Meldungen kommen nur von den eigenen Seiten
  if (process.env.NODE_ENV !== "production" && LOCAL_DEV_ORIGIN.test(origin)) return true;
  const host = new URL(SITE).host.replace(/^www\./, "");
  return origin === `https://${host}` || origin === `https://www.${host}`;
}

function limited(request: Request): boolean {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? request.headers.get("x-real-ip") ?? "unknown";
  const now = Date.now();
  for (const [key, entry] of hits) if (now > entry.resetAt) hits.delete(key);
  const entry = hits.get(ip);
  if (!entry) {
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count++;
  return entry.count > MAX_HITS;
}

function parseEvents(value: unknown): ActivityEvent[] {
  if (!Array.isArray(value)) return [];
  const events: ActivityEvent[] = [];
  for (const item of value.slice(0, MAX_EVENTS)) {
    if (typeof item !== "object" || item === null) continue;
    const raw = item as Record<string, unknown>;
    const kind = ACTIVITY_KINDS.find((k) => k === raw.k) as ActivityKind | undefined;
    if (!kind) continue;
    const at = typeof raw.at === "number" && Number.isFinite(raw.at) ? Math.min(Math.max(raw.at, 0), 86_400) : 0;
    const text = kind === "page" ? cleanPath(raw.v) : clean(raw.v, 80);
    if (text) events.push({ kind, value: text, at });
  }
  return events;
}

export async function POST(request: Request) {
  if (!originOk(request.headers.get("origin"))) return new NextResponse(null, { status: 403 });
  const userAgent = request.headers.get("user-agent");
  if (looksLikeBot(userAgent)) return new NextResponse(null, { status: 204 }); // normale Antwort, damit Bots nicht wiederholen
  if (limited(request)) return new NextResponse(null, { status: 429 });
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) return new NextResponse(null, { status: 413 });
    const body = JSON.parse(raw) as Record<string, unknown>;
    const events = parseEvents(body.events);
    if (!events.length) return new NextResponse(null, { status: 400 });
    const duration = typeof body.duration === "number" && Number.isFinite(body.duration) ? Math.min(Math.max(body.duration, 0), 86_400) : 0;
    await reportVisit({
      events,
      part: body.part === "more" ? "more" : "first",
      hot: body.hot === true,
      referrer: cleanHost(body.referrer),
      locale: clean(body.locale, 5),
      viewport: clean(body.viewport, 16),
      userAgent: describeBrowser(userAgent),
      duration,
    });
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  return new NextResponse(null, { status: 204 });
}
