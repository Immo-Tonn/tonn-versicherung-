// Nachrichten an den Telegram-Chat des Teams (nur Server). Fehler und fehlende Einstellungen werden still ignoriert: Der Versand darf die Website nie stören.
//
// Umgebungsvariablen (auf dem Server in .env.production, nie im Repository):
//  - TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID                    Bot und Chat (Pflicht für den Versand)
//  - TELEGRAM_ACTIVITY_BOT_TOKEN, TELEGRAM_ACTIVITY_CHAT_ID  optional: eigener Bot/Chat nur für Besuchsmeldungen
//  - TELEGRAM_DRY_RUN=1                                      nichts senden, Text nur in das Server-Log schreiben (zum Testen)

export type TelegramChannel = "lead" | "activity";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW: Record<TelegramChannel, number> = { lead: 30, activity: 25 };
const sent: Record<TelegramChannel, number[]> = { lead: [], activity: [] };

const target = (channel: TelegramChannel): { token: string; chatId: string } | null => {
  const own = channel === "activity";
  const token = (own && process.env.TELEGRAM_ACTIVITY_BOT_TOKEN?.trim()) || process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = (own && process.env.TELEGRAM_ACTIVITY_CHAT_ID?.trim()) || process.env.TELEGRAM_CHAT_ID?.trim();
  return token && chatId ? { token, chatId } : null;
};

/** Sendet einen Text (höchstens 3800 Zeichen). Liefert true, wenn Telegram die Nachricht angenommen hat (oder im Testmodus geloggt wurde). */
export async function sendTelegram(channel: TelegramChannel, text: string): Promise<boolean> {
  try {
    const body = text.slice(0, 3800);
    if (!body) return false;
    if (process.env.TELEGRAM_DRY_RUN === "1") {
      console.log(`[telegram:${channel}]\n${body}`);
      return true;
    }
    const to = target(channel);
    if (!to) return false;
    const now = Date.now();
    sent[channel] = sent[channel].filter((t) => now - t < WINDOW_MS);
    if (sent[channel].length >= MAX_PER_WINDOW[channel]) return false; // Schutz vor Überflutung des Chats
    sent[channel].push(now);
    const res = await fetch(`https://api.telegram.org/bot${to.token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: to.chatId, text: body, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(3500),
    });
    return res.ok;
  } catch {
    return false; // kein Token oder Text im Log
  }
}

/** Testhilfe: Zähler zurücksetzen */
export const resetTelegramLimits = () => {
  sent.lead = [];
  sent.activity = [];
};
