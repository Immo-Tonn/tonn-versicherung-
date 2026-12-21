import { clientIp, rateLimited } from "@/lib/termin/rateLimit";
import { decideByToken } from "@/lib/termin/service";

export const dynamic = "force-dynamic";

/** Absagen/Verschieben durch Andreas Tonn (Formular auf /termin/aktion). Antwort: Weiterleitung auf eine Ergebnisseite ohne Personendaten. */
export async function POST(req: Request) {
  const to = (code: string) => new Response(null, { status: 303, headers: { Location: `/termin/aktion?ergebnis=${code}`, "Cache-Control": "no-store" } });
  if (rateLimited(`entscheidung:${clientIp(req)}`, 30, 10 * 60_000)) return to("rate");
  let t = "";
  let note = "";
  try {
    const f = await req.formData();
    t = String(f.get("t") ?? "");
    note = String(f.get("note") ?? "");
  } catch {
    return to("invalid_link");
  }
  const r = await decideByToken(t, note);
  return to(r.ok ? r.status : r.error);
}
