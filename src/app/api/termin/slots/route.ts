import { NextResponse } from "next/server";
import { clientIp, rateLimited } from "@/lib/termin/rateLimit";
import { getSlots } from "@/lib/termin/service";

export const dynamic = "force-dynamic";

/** Buchbare Zeiten (nur Datum und Uhrzeit, keine Personendaten): GET /api/termin/slots?type=erstgespraech */
export async function GET(req: Request) {
  const headers = { "Cache-Control": "no-store" };
  if (rateLimited(`slots:${clientIp(req)}`, 120, 10 * 60_000)) return NextResponse.json({ ok: false, error: "rate" }, { status: 429, headers });
  let slots;
  try {
    slots = getSlots(new URL(req.url).searchParams.get("type") ?? "");
  } catch {
    // Datenbank nicht erreichbar: Formular zeigt die Telefon-Alternative (keine Details im Log mit Personenbezug)
    console.error("[termin] Slots: Datenbank nicht verfügbar");
    return NextResponse.json({ ok: false, error: "unavailable" }, { status: 503, headers });
  }
  if (!slots) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400, headers });
  return NextResponse.json({ ok: true, ...slots }, { headers });
}
