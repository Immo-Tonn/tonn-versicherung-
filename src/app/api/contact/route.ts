import { NextResponse } from "next/server";
import { LIMITS, validate, type ContactInput } from "@/app/(de)/kontakt/_lib/schema";
import { parseContactContext } from "@/lib/contact/context";
import { buildContactMail, LOCALE_LABELS, type RequestLocale } from "@/lib/contact/mail";
import { notifyLead } from "@/lib/visit/lead";
import { officeCc } from "@/lib/termin/mail";

/** Empfänger ist fest auf dem Server hinterlegt und kommt nie aus dem Browser. */
const RECIPIENT = "andreas@tonn-versicherung.de";

// einfache Begrenzung pro IP (im Speicher; bei mehreren Instanzen ggf. durch Edge-/Redis-Limit ergänzen)
const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 5;

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
  return list.length > MAX_HITS;
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  // Honeypot: Bots füllen das versteckte Feld aus – still als Erfolg behandeln, nichts senden.
  if (typeof body.website === "string" && body.website.trim() !== "") return NextResponse.json({ ok: true });

  let locale: RequestLocale = "de";
  if (body.locale !== undefined && body.locale !== null) {
    if (typeof body.locale !== "string" || !Object.prototype.hasOwnProperty.call(LOCALE_LABELS, body.locale)) return NextResponse.json({ ok: false, error: "invalid_locale" }, { status: 400 });
    locale = body.locale as RequestLocale;
  }

  const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max + 1) : "");
  const input: ContactInput = {
    topic: str(body.topic, 100),
    name: str(body.name, LIMITS.name),
    email: str(body.email, LIMITS.email),
    replyVia: str(body.replyVia, 20),
    phone: str(body.phone, LIMITS.phone),
    message: str(body.message, LIMITS.message),
    privacyAcknowledged: body.privacyAcknowledged,
  };
  const errors = validate(input);
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 400 });

  const ip = (req.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
  if (rateLimited(ip)) return NextResponse.json({ ok: false, error: "rate" }, { status: 429 });

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_MAIL_FROM;
  if (!apiKey || !from) {
    console.error("[contact] E-Mail-Versand nicht konfiguriert (RESEND_API_KEY / CONTACT_MAIL_FROM fehlen)");
    return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
  }

  const email = input.email.trim();
  const mail = buildContactMail(input, locale, body.context);

  try {
    const res = await fetch(process.env.CONTACT_MAIL_API_URL ?? "https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [RECIPIENT],
        // Kopie ans Büro (TERMIN_NOTIFY_CC), damit keine Anfrage übersehen wird
        ...(officeCc() ? { cc: officeCc() } : {}),
        reply_to: email,
        subject: mail.subject, // nur feste Listenwerte (Thema, Ziel), kein freier Text
        text: mail.text,
        html: mail.html,
      }),
    });
    if (!res.ok) {
      console.error(`[contact] Mail-Dienst antwortete mit HTTP ${res.status}`);
      return NextResponse.json({ ok: false, error: "send_failed" }, { status: 502 });
    }
  } catch {
    console.error("[contact] Mail-Dienst nicht erreichbar");
    return NextResponse.json({ ok: false, error: "send_failed" }, { status: 502 });
  }
  // Meldung an das Team (Telegram): nur Thema und Herkunft aus festen Listen, nie Name, Kontaktdaten oder Nachricht. Ein Fehler hier ändert nichts am Ergebnis.
  const ctx = parseContactContext(body.context as Record<string, unknown> | undefined);
  void notifyLead({ kind: "kontakt", topic: input.topic, intent: ctx.intent, city: ctx.city, source: ctx.source, locale });
  return NextResponse.json({ ok: true });
}
