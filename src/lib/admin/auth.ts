// Anmeldung, Erstregistrierung, Sitzungen, Passwort-Rücksetzen und E-Mail-Änderung. Ohne Next.js, damit alles testbar ist.
// In der Datenbank stehen nur Hashwerte der Sitzungs- und Link-Token.
import { createHash, randomBytes } from "node:crypto";
import { getDb } from "../termin/store.ts";
import { clearRateLimits, rateLimited } from "../termin/rateLimit.ts";
import { sendMail } from "../termin/mail.ts";
import { SITE } from "../termin/mails.ts";
import { hashPassword, markAddressUsed, MAX_PASSWORD, MAX_USERS, MIN_PASSWORD, normalizeEmail, verifyPassword } from "./account.ts";

export const SESSION_DAYS = 30;
export const LINK_MINUTES = 60;
const WINDOW = 15 * 60_000;
const MAX_FAILS_EMAIL = 5;
const MAX_FAILS_IP = 15;

export type AdminUser = { id: number; email: string };

const sha = (v: string) => createHash("sha256").update(v).digest("base64url");
const newToken = () => randomBytes(32).toString("base64url");

// ---- Fehlversuche (nur im Arbeitsspeicher) ----
const fails = new Map<string, number[]>();
const recent = (key: string, now: number) => (fails.get(key) ?? []).filter((t) => now - t < WINDOW);
const addFail = (key: string, now: number) => fails.set(key, [...recent(key, now), now]);
/** nur für Tests */
export const resetLimits = () => {
  fails.clear();
  clearRateLimits();
};

let dummy: Promise<string> | null = null;

export type LoginResult = { ok: true; token: string; expires: number } | { ok: false; error: "credentials" | "rate" };

export async function login(email: string, password: string, ip: string, now = Date.now()): Promise<LoginResult> {
  const mail = normalizeEmail(email).slice(0, 200);
  const keys = [`e:${mail}`, `i:${ip}`];
  if (recent(keys[0], now).length >= MAX_FAILS_EMAIL || recent(keys[1], now).length >= MAX_FAILS_IP) return { ok: false, error: "rate" };
  const row = getDb().prepare("SELECT id, password FROM admin_user WHERE email = ?").get(mail) as { id: number; password: string } | undefined;
  // auch ohne Konto rechnen, damit Antwort und Dauer gleich sind
  const stored = row?.password ?? (await (dummy ??= hashPassword("kein-konto-vorhanden")));
  const valid = password.length <= MAX_PASSWORD && (await verifyPassword(password, stored));
  if (!row || !valid) {
    keys.forEach((k) => addFail(k, now));
    return { ok: false, error: "credentials" };
  }
  fails.delete(keys[0]);
  return { ok: true, ...createSession(Number(row.id), now) };
}

export function createSession(userId: number, now = Date.now()) {
  const token = newToken();
  const expires = now + SESSION_DAYS * 86_400_000;
  const db = getDb();
  db.prepare("DELETE FROM admin_session WHERE expires_at <= ?").run(now);
  db.prepare("INSERT INTO admin_session (hash, user_id, expires_at) VALUES (?, ?, ?)").run(sha(token), userId, expires);
  return { token, expires };
}

export function sessionUser(token: string | undefined, now = Date.now()): AdminUser | null {
  if (!token) return null;
  const row = getDb()
    .prepare("SELECT u.id, u.email FROM admin_session s JOIN admin_user u ON u.id = s.user_id WHERE s.hash = ? AND s.expires_at > ?")
    .get(sha(token), now) as AdminUser | undefined;
  return row ? { id: Number(row.id), email: row.email } : null;
}

export function logout(token: string | undefined) {
  if (token) getDb().prepare("DELETE FROM admin_session WHERE hash = ?").run(sha(token));
}

// ---- Einmal-Links ----
type Purpose = "reset" | "email" | "register";

function createLink(userId: number, purpose: Purpose, payload: string, now: number): string {
  const token = newToken();
  const db = getDb();
  // ein neuer Link ersetzt den alten (bei der Registrierung gibt es noch kein Konto: dann je Adresse)
  db.prepare("DELETE FROM admin_token WHERE expires_at <= ? OR (user_id = ? AND purpose = ? AND (user_id <> 0 OR payload = ?))").run(now, userId, purpose, payload);
  db.prepare("INSERT INTO admin_token (hash, user_id, purpose, payload, expires_at) VALUES (?, ?, ?, ?, ?)").run(sha(token), userId, purpose, payload, now + LINK_MINUTES * 60_000);
  return token;
}

export function checkLink(token: string, purpose: Purpose, now = Date.now()): { userId: number; payload: string } | null {
  const row = getDb().prepare("SELECT user_id, payload FROM admin_token WHERE hash = ? AND purpose = ? AND expires_at > ?").get(sha(token), purpose, now) as { user_id: number; payload: string } | undefined;
  return row ? { userId: Number(row.user_id), payload: row.payload } : null;
}

/** Link verbrauchen (wirkt genau einmal). */
function consumeLink(token: string, purpose: Purpose, now: number) {
  const found = checkLink(token, purpose, now);
  if (!found) return null;
  const used = getDb().prepare("DELETE FROM admin_token WHERE hash = ?").run(sha(token));
  return Number(used.changes) === 1 ? found : null;
}

const textMail = (to: string, subject: string, paragraphs: string[]) => ({ to, subject, text: paragraphs.join("\n\n") });

// ---- Erstregistrierung: nur für Adressen aus ADMIN_ALLOWED_EMAILS ----
const allowed = () => (process.env.ADMIN_ALLOWED_EMAILS ?? "").split(",").map(normalizeEmail).filter(Boolean);
const userCount = () => Number((getDb().prepare("SELECT COUNT(*) AS n FROM admin_user").get() as { n: number }).n);
const accountId = (mail: string) => (getDb().prepare("SELECT id FROM admin_user WHERE email = ?").get(mail) as { id: number } | undefined)?.id;
const mayRegister = (mail: string) => allowed().includes(mail) && !getDb().prepare("SELECT 1 FROM admin_used_address WHERE email = ?").get(mail) && userCount() < MAX_USERS;

async function sendResetMail(userId: number, mail: string, now: number) {
  const link = `${SITE}/admin/passwort-neu?t=${createLink(userId, "reset", "", now)}`;
  await sendMail(textMail(mail, "Passwort zurücksetzen", ["Sie haben für den internen Bereich ein neues Passwort angefordert.", `Neues Passwort festlegen: ${link}`, `Der Link ist ${LINK_MINUTES} Minuten gültig und kann einmal genutzt werden. Wenn Sie das nicht waren, müssen Sie nichts tun.`]));
}

/** Die Seite antwortet immer gleich. Wer schon ein Konto hat, bekommt stattdessen den Link zum Zurücksetzen des Passworts. */
export async function requestRegistration(email: string, ip: string, now = Date.now()): Promise<void> {
  const mail = normalizeEmail(email).slice(0, 200);
  if (rateLimited(`reg-ip:${ip}`, 5, WINDOW, now) || rateLimited(`reg-mail:${mail}`, 3, WINDOW, now)) return;
  const existing = accountId(mail);
  if (existing) return sendResetMail(Number(existing), mail, now);
  if (!mayRegister(mail)) return;
  const link = `${SITE}/admin/passwort-festlegen?t=${createLink(0, "register", mail, now)}`;
  await sendMail(textMail(mail, "Zugang zum internen Bereich einrichten", ["Für diese Adresse wurde der Zugang zum internen Bereich angefordert.", `Passwort festlegen: ${link}`, `Der Link ist ${LINK_MINUTES} Minuten gültig und kann einmal genutzt werden. Wenn Sie das nicht waren, müssen Sie nichts tun.`]));
}

/** Passwort festlegen: legt das Konto an und meldet an. null = Link ungültig, abgelaufen, benutzt oder Adresse nicht (mehr) zugelassen. */
export async function completeRegistration(token: string, password: string, now = Date.now()): Promise<{ token: string; expires: number } | null> {
  const hash = await hashPassword(password);
  const link = consumeLink(token, "register", now);
  if (!link || !mayRegister(link.payload)) return null;
  const db = getDb();
  const created = db.prepare("INSERT INTO admin_user (email, password, created_at) VALUES (?, ?, ?)").run(link.payload, hash, now);
  markAddressUsed(db, link.payload);
  return createSession(Number(created.lastInsertRowid), now);
}

/** Antwortet immer gleich, damit nicht erkennbar ist, ob es das Konto gibt. */
export async function requestPasswordReset(email: string, ip: string, now = Date.now()): Promise<void> {
  const mail = normalizeEmail(email).slice(0, 200);
  if (rateLimited(`reset-ip:${ip}`, 5, WINDOW, now) || rateLimited(`reset-mail:${mail}`, 3, WINDOW, now)) return;
  const id = accountId(mail);
  if (id) await sendResetMail(Number(id), mail, now);
}

export const passwordProblem = (password: string, repeat: string): "short" | "mismatch" | null =>
  password.length < MIN_PASSWORD || password.length > MAX_PASSWORD ? "short" : password !== repeat ? "mismatch" : null;

export async function resetPassword(token: string, password: string, now = Date.now()): Promise<boolean> {
  const hash = await hashPassword(password);
  const link = consumeLink(token, "reset", now);
  if (!link) return false;
  getDb().prepare("UPDATE admin_user SET password = ? WHERE id = ?").run(hash, link.userId);
  getDb().prepare("DELETE FROM admin_session WHERE user_id = ?").run(link.userId);
  getDb().prepare("DELETE FROM push_subscription WHERE user_id = ?").run(link.userId);
  return true;
}

async function passwordMatches(userId: number, password: string): Promise<boolean> {
  const row = getDb().prepare("SELECT password FROM admin_user WHERE id = ?").get(userId) as { password: string } | undefined;
  return !!row && password.length <= MAX_PASSWORD && (await verifyPassword(password, row.password));
}

/** Neues Passwort; alle anderen Sitzungen dieses Kontos werden beendet. */
export async function changePassword(userId: number, current: string, next: string, keepToken: string, now = Date.now()): Promise<boolean> {
  if (rateLimited(`pw:${userId}`, 8, WINDOW, now) || !(await passwordMatches(userId, current))) return false;
  getDb().prepare("UPDATE admin_user SET password = ? WHERE id = ?").run(await hashPassword(next), userId);
  getDb().prepare("DELETE FROM admin_session WHERE user_id = ? AND hash <> ?").run(userId, sha(keepToken));
  getDb().prepare("DELETE FROM push_subscription WHERE user_id = ?").run(userId); // z. B. verlorenes Handy; auf eigenen Geräten neu aktivieren
  return true;
}

export type EmailChangeResult = "sent" | "password" | "invalid" | "taken" | "send_failed";

export async function requestEmailChange(userId: number, current: string, newEmail: string, now = Date.now()): Promise<EmailChangeResult> {
  const mail = normalizeEmail(newEmail);
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[a-z]{2,}$/.test(mail) || mail.length > 200) return "invalid";
  if (rateLimited(`mailchange:${userId}`, 5, WINDOW, now) || !(await passwordMatches(userId, current))) return "password";
  if (getDb().prepare("SELECT 1 FROM admin_user WHERE email = ?").get(mail)) return "taken";
  const link = `${SITE}/admin/email-bestaetigen?t=${createLink(userId, "email", mail, now)}`;
  const sent = await sendMail(textMail(mail, "Neue E-Mail-Adresse bestätigen", ["Diese Adresse soll künftig für die Anmeldung im internen Bereich gelten.", `Adresse bestätigen: ${link}`, `Der Link ist ${LINK_MINUTES} Minuten gültig und kann einmal genutzt werden.`]));
  return sent ? "sent" : "send_failed";
}

export function confirmEmailChange(token: string, now = Date.now()): boolean {
  const link = consumeLink(token, "email", now);
  if (!link) return false;
  try {
    const old = getDb().prepare("SELECT email FROM admin_user WHERE id = ?").get(link.userId) as { email: string } | undefined;
    getDb().prepare("UPDATE admin_user SET email = ? WHERE id = ?").run(link.payload, link.userId);
    if (old) markAddressUsed(getDb(), old.email);
    markAddressUsed(getDb(), link.payload);
  } catch {
    return false; // Adresse inzwischen vergeben
  }
  return true;
}
