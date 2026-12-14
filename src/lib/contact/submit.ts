// Absenden des Kontaktformulars (DE und EN/RU gemeinsam). Das Ereignis „Anfrage gesendet“ wird nur nach der Bestätigung des Servers gezählt, genau einmal.
import { analyticsParams, type ContactContext } from "./context.ts";

export type SubmitResult = { ok: true } | { ok: false; errors?: Record<string, string> };

export async function submitContact(
  payload: Record<string, unknown> & { website: string; context: ContactContext },
  deps: { fetch: typeof fetch; endpoint?: string; track: (params: Record<string, string>) => void },
): Promise<SubmitResult> {
  try {
    const res = await deps.fetch(deps.endpoint ?? "/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const data = (await res.json().catch(() => null)) as { ok?: boolean; errors?: Record<string, string> } | null;
    if (res.ok && data?.ok) {
      // Bots (Honeypot ausgefüllt) werden vom Server still „bestätigt“ und nicht gezählt.
      if (payload.website.trim() === "") deps.track(analyticsParams(payload.context));
      return { ok: true };
    }
    return { ok: false, errors: data?.errors };
  } catch {
    return { ok: false };
  }
}
