// E-Mail-Versand für die Terminbuchung über den vorhandenen Dienst (Resend, wie /api/contact). Keine Personendaten im Log.
// Testschutz: Außerhalb von Production (und mit TERMIN_MAIL_MODE=test) wird NICHTS versendet, die Nachrichten landen nur in einem Zwischenspeicher
// (globalThis.__terminOutbox). Mit TERMIN_TEST_RECIPIENT gehen alle Nachrichten (auch in Production) ausschließlich an diese Adresse.

export type Mail = { to: string; subject: string; text: string; html?: string; replyTo?: string; cc?: string[]; attachments?: { filename: string; content: string; contentType?: string }[] };

type Outbox = Mail[];
const g = globalThis as unknown as { __terminOutbox?: Outbox };
export const outbox = (): Outbox => (g.__terminOutbox ??= []);

export const mailMode = (): "test" | "live" => {
  const m = process.env.TERMIN_MAIL_MODE;
  if (m === "live" || m === "test") return m;
  return process.env.NODE_ENV === "production" ? "live" : "test";
};

/** Kopie der Büro-Mails (Neuer Termin, Absage): Adressen aus TERMIN_NOTIFY_CC, durch Komma getrennt. Steht nicht im Code. */
export function officeCc(): string[] | undefined {
  const list = (process.env.TERMIN_NOTIFY_CC ?? "").split(",").map((a) => a.trim()).filter((a) => /^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(a));
  return list.length ? list : undefined;
}

export async function sendMail(mail: Mail): Promise<boolean> {
  if (mailMode() === "test") {
    outbox().push(mail);
    return true;
  }
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_MAIL_FROM;
  if (!apiKey || !from) {
    console.error("[termin] E-Mail-Versand nicht konfiguriert (RESEND_API_KEY / CONTACT_MAIL_FROM)");
    return false;
  }
  const override = process.env.TERMIN_TEST_RECIPIENT?.trim();
  try {
    const res = await fetch(process.env.CONTACT_MAIL_API_URL ?? "https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [override || mail.to],
        ...(!override && mail.cc?.length ? { cc: mail.cc } : {}),
        ...(mail.replyTo ? { reply_to: mail.replyTo } : {}),
        subject: override ? `[TEST] ${mail.subject}` : mail.subject,
        text: mail.text,
        ...(mail.html ? { html: mail.html } : {}),
        ...(mail.attachments ? { attachments: mail.attachments.map((a) => ({ filename: a.filename, content: a.content })) } : {}),
      }),
    });
    if (!res.ok) console.error(`[termin] Mail-Dienst antwortete mit HTTP ${res.status}`);
    return res.ok;
  } catch {
    console.error("[termin] Mail-Dienst nicht erreichbar");
    return false;
  }
}
