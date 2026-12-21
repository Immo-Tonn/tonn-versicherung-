// Web-Push an die Geräte der beiden Konten (Paket web-push, Schlüssel aus VAPID_*). Keine Adressen oder Inhalte in Logs.
import { sendNotification } from "web-push";
import { TIME_ZONE } from "../termin/config.ts";
import { typeName } from "../termin/labels.ts";
import { utcToZoned } from "../termin/slots.ts";
import { getDb, type Termin } from "../termin/store.ts";

export type Subscription = { endpoint: string; keys: { p256dh: string; auth: string } };
export type PushMessage = { title: string; body: string; url: string };
type Sender = typeof sendNotification;

const MAX_PER_USER = 10;
/** Nur die Zustelldienste der Browser: So kann der Server nicht dazu gebracht werden, beliebige Adressen aufzurufen. */
const PUSH_HOSTS = [/^fcm\.googleapis\.com$/, /^android\.googleapis\.com$/, /(^|\.)push\.apple\.com$/, /(^|\.)push\.services\.mozilla\.com$/, /(^|\.)notify\.windows\.com$/];

let sender: Sender = sendNotification;
/** nur für Tests */
export const setPushSender = (fake: Sender | null) => {
  sender = fake ?? sendNotification;
};

export function vapidConfig() {
  const publicKey = process.env.VAPID_PUBLIC_KEY?.trim();
  const privateKey = process.env.VAPID_PRIVATE_KEY?.trim();
  const subject = process.env.VAPID_SUBJECT?.trim();
  return publicKey && privateKey && subject ? { publicKey, privateKey, subject } : null;
}

export function parseSubscription(input: unknown): Subscription | null {
  const x = input as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } } | null;
  const endpoint = x?.endpoint;
  const p256dh = x?.keys?.p256dh;
  const auth = x?.keys?.auth;
  if (typeof endpoint !== "string" || typeof p256dh !== "string" || typeof auth !== "string") return null;
  if (endpoint.length > 600 || !/^[A-Za-z0-9_-]{80,100}=*$/.test(p256dh) || !/^[A-Za-z0-9_-]{16,40}=*$/.test(auth)) return null;
  let url: URL;
  try {
    url = new URL(endpoint);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.port || !PUSH_HOSTS.some((h) => h.test(url.hostname))) return null;
  return { endpoint, keys: { p256dh, auth } };
}

/** Gerät anmelden (je Gerät eine Zeile; meldet sich dort das andere Konto an, gehört das Gerät ihm). */
export function saveSubscription(userId: number, input: unknown, now = Date.now()): boolean {
  const s = parseSubscription(input);
  if (!s) return false;
  const db = getDb();
  db.prepare("INSERT OR REPLACE INTO push_subscription (endpoint, user_id, p256dh, auth, created_at) VALUES (?, ?, ?, ?, ?)").run(s.endpoint, userId, s.keys.p256dh, s.keys.auth, now);
  db.prepare("DELETE FROM push_subscription WHERE user_id = ? AND endpoint NOT IN (SELECT endpoint FROM push_subscription WHERE user_id = ? ORDER BY created_at DESC LIMIT ?)").run(userId, userId, MAX_PER_USER);
  return true;
}

export const hasSubscription = (userId: number, endpoint: string) => !!getDb().prepare("SELECT 1 FROM push_subscription WHERE user_id = ? AND endpoint = ?").get(userId, endpoint);
export const removeSubscription = (userId: number, endpoint: string) => Number(getDb().prepare("DELETE FROM push_subscription WHERE user_id = ? AND endpoint = ?").run(userId, endpoint).changes) === 1;

/** Inhalt: Terminart, Datum, Uhrzeit und, falls vorhanden, der Name. Der Link enthält nur das Datum. */
export function pushMessage(kind: "confirmed" | "cancelled", t: Termin): PushMessage {
  const when = new Intl.DateTimeFormat("de-DE", { timeZone: TIME_ZONE, weekday: "short", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(t.start_utc);
  return {
    title: kind === "confirmed" ? "Neuer Termin" : "Termin abgesagt",
    body: [typeName(t.type, "de"), `${when} Uhr`, t.name].filter(Boolean).join(" · "),
    url: `/admin/tag?d=${utcToZoned(t.start_utc, TIME_ZONE).date}`,
  };
}

/** Sendet an alle angemeldeten Geräte. Nicht mehr gültige Anmeldungen (404/410) werden gelöscht. Wirft nie. */
export async function sendPush(message: PushMessage): Promise<{ sent: number; removed: number }> {
  const result = { sent: 0, removed: 0 };
  try {
    const vapid = vapidConfig();
    if (!vapid) return result;
    const rows = getDb().prepare("SELECT s.endpoint, s.p256dh, s.auth FROM push_subscription s JOIN admin_user u ON u.id = s.user_id").all() as { endpoint: string; p256dh: string; auth: string }[];
    await Promise.all(
      rows.map(async (r) => {
        try {
          await sender({ endpoint: r.endpoint, keys: { p256dh: r.p256dh, auth: r.auth } }, JSON.stringify(message), { vapidDetails: vapid, TTL: 86_400, urgency: "high", timeout: 10_000 });
          result.sent++;
        } catch (e) {
          const status = (e as { statusCode?: number }).statusCode;
          if (status === 404 || status === 410) {
            getDb().prepare("DELETE FROM push_subscription WHERE endpoint = ?").run(r.endpoint);
            result.removed++;
          } else console.error(`[push] Zustellung fehlgeschlagen (${status ?? "ohne Antwort"})`);
        }
      }),
    );
  } catch {
    console.error("[push] Versand fehlgeschlagen");
  }
  return result;
}

export const notifyAdmins = (kind: "confirmed" | "cancelled", t: Termin) => sendPush(pushMessage(kind, t));
