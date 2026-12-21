// Signierte Links (HMAC-SHA256): Bestätigung und Absage durch den Kunden ("kunde", "storno"), Verschieben/Absagen durch das Büro. Kein Login, begrenzte Gültigkeit, keine Personendaten im Link.
import { createHmac, timingSafeEqual } from "node:crypto";

export type TokenAction = "kunde" | "storno" | "verschieben" | "absagen";
export const TOKEN_ACTIONS: readonly TokenAction[] = ["kunde", "storno", "verschieben", "absagen"];

const b64 = (b: Buffer) => b.toString("base64url");

function secret(): string {
  const s = process.env.TERMIN_SECRET;
  if (s && s.length >= 32) return s;
  // Nur lokal/Test: fester Wert. In Production ohne Secret wird kein Link erzeugt und keiner akzeptiert.
  if (process.env.NODE_ENV !== "production") return "dev-only-secret-for-local-testing-0123456789";
  throw new Error("TERMIN_SECRET fehlt oder ist zu kurz (mindestens 32 Zeichen)");
}

const sign = (payload: string) => b64(createHmac("sha256", secret()).update(payload).digest());

/** Nicht umkehrbarer Prüfwert (z. B. der IP-Adresse für das Reservierungslimit); der Klartext wird nicht gespeichert. */
export const fingerprint = (value: string): string => sign(`fp:${value}`);

/** Token: `<id>.<aktion>.<ablauf in Sekunden>.<signatur>` (id = zufällige Kennung, enthält keine Personendaten) */
export function createToken(id: string, action: TokenAction, expiresAtMs: number): string {
  const exp = Math.floor(expiresAtMs / 1000);
  const payload = `${id}.${action}.${exp}`;
  return `${payload}.${sign(payload)}`;
}

export type TokenCheck = { ok: true; id: string; action: TokenAction } | { ok: false; reason: "format" | "signature" } | { ok: false; reason: "expired"; id: string; action: TokenAction };

export function verifyToken(token: unknown, now = Date.now()): TokenCheck {
  if (typeof token !== "string" || token.length > 200) return { ok: false, reason: "format" };
  const parts = token.split(".");
  if (parts.length !== 4) return { ok: false, reason: "format" };
  const [id, action, exp, sig] = parts;
  if (!/^[A-Za-z0-9_-]{16,40}$/.test(id) || !(TOKEN_ACTIONS as readonly string[]).includes(action) || !/^\d{9,12}$/.test(exp)) return { ok: false, reason: "format" };
  let expected: string;
  try {
    expected = sign(`${id}.${action}.${exp}`);
  } catch {
    return { ok: false, reason: "signature" };
  }
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return { ok: false, reason: "signature" };
  if (Number(exp) * 1000 < now) return { ok: false, reason: "expired", id, action: action as TokenAction };
  return { ok: true, id, action: action as TokenAction };
}
