import { NextResponse } from "next/server";
import { clientIp, rateLimited } from "@/lib/termin/rateLimit";
import { parseBooking, submitBooking } from "@/lib/termin/service";

export const dynamic = "force-dynamic";
const noStore = { "Cache-Control": "no-store" };
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: noStore });

/** Termin reservieren (der Kunde bestätigt anschließend per E-Mail). Antworten enthalten keine Personendaten; es wird nichts davon geloggt. */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
    if (typeof body !== "object" || body === null || Array.isArray(body)) throw new Error("bad");
  } catch {
    return json({ ok: false, error: "invalid" }, 400);
  }
  // Honeypot: Bots füllen das versteckte Feld aus; still als Erfolg behandeln, nichts speichern oder senden.
  if (typeof body.website === "string" && body.website.trim() !== "") return json({ ok: true });
  if (rateLimited(`termin:${clientIp(req)}`, 5, 10 * 60_000)) return json({ ok: false, error: "rate" }, 429);
  const result = await submitBooking(parseBooking(body), Date.now(), clientIp(req));
  if (result.ok) return json({ ok: true });
  switch (result.error) {
    case "invalid":
      return json({ ok: false, error: "invalid", fields: result.fields }, 400);
    case "taken":
      return json({ ok: false, error: "taken" }, 409);
    case "too_soon":
      return json({ ok: false, error: "too_soon" }, 409);
    case "too_many":
      return json({ ok: false, error: "too_many" }, 429);
    case "not_configured":
      return json({ ok: false, error: "not_configured" }, 503);
    default:
      return json({ ok: false, error: "send_failed" }, 502);
  }
}
