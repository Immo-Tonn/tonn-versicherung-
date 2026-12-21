import { clientIp, rateLimited } from "@/lib/termin/rateLimit";
import { cancelByToken } from "@/lib/termin/service";

export const dynamic = "force-dynamic";

/** Absage durch den Kunden (Formular auf /termin/absagen). Nur POST, damit das bloße Abrufen des Links (z. B. durch Mail-Scanner) nichts absagt. */
export async function POST(req: Request) {
  const to = (state: string, locale = "de") => new Response(null, { status: 303, headers: { Location: `/termin/absagen?ergebnis=${state}&l=${locale}`, "Cache-Control": "no-store" } });
  if (rateLimited(`storno:${clientIp(req)}`, 20, 10 * 60_000)) return to("rate");
  let t = "";
  try {
    t = String((await req.formData()).get("t") ?? "");
  } catch {
    return to("invalid");
  }
  const r = await cancelByToken(t);
  return to(r.state, r.locale);
}
