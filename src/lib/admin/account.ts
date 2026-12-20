// Konten des internen Bereichs: Tabellen und Passwort-Hashing. Nur Node-Bordmittel und ohne weitere Importe,
// damit das Skript scripts/admin-create.ts diese Datei auch im Server-Container direkt laden kann.
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";

export const ADMIN_SCHEMA = `
  CREATE TABLE IF NOT EXISTS admin_user (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS admin_used_address (
    email TEXT PRIMARY KEY
  );
  CREATE TABLE IF NOT EXISTS admin_session (
    hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS admin_token (
    hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    purpose TEXT NOT NULL,
    payload TEXT NOT NULL DEFAULT '',
    expires_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS push_subscription (
    endpoint TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    p256dh TEXT NOT NULL,
    auth TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
`;

export const MIN_PASSWORD = 10;
export const MAX_PASSWORD = 200;
export const MAX_USERS = 2;

const N = 2 ** 15;
const derive = (password: string, salt: Buffer, n: number, r: number, p: number) =>
  new Promise<Buffer>((resolve, reject) => scrypt(password.normalize("NFKC"), salt, 64, { N: n, r, p, maxmem: 128 * 1024 * 1024 }, (e, key) => (e ? reject(e) : resolve(key))));

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(password, salt, N, 8, 1);
  return ["scrypt", N, 8, 1, salt.toString("base64url"), key.toString("base64url")].join("$");
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [alg, n, r, p, salt, key] = stored.split("$");
  if (alg !== "scrypt" || !key) return false;
  const expected = Buffer.from(key, "base64url");
  const actual = await derive(password, Buffer.from(salt, "base64url"), Number(n), Number(r), Number(p));
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

/** Eine Adresse, die schon einmal ein Konto hatte, kann sich nicht erneut registrieren (z. B. nach einer E-Mail-Änderung). */
export const markAddressUsed = (db: DatabaseSync, email: string) => db.prepare("INSERT OR IGNORE INTO admin_used_address (email) VALUES (?)").run(email);

export type CreateUserResult = "created" | "updated" | "limit";

/** Legt ein Konto an oder setzt für ein vorhandenes das Passwort neu (dabei werden dessen Sitzungen beendet). Höchstens MAX_USERS Konten. */
export async function saveUser(db: DatabaseSync, email: string, password: string, now = Date.now()): Promise<CreateUserResult> {
  const mail = normalizeEmail(email);
  const hash = await hashPassword(password);
  db.exec(ADMIN_SCHEMA);
  const existing = db.prepare("SELECT id FROM admin_user WHERE email = ?").get(mail) as { id: number } | undefined;
  if (existing) {
    db.prepare("UPDATE admin_user SET password = ? WHERE id = ?").run(hash, existing.id);
    db.prepare("DELETE FROM admin_session WHERE user_id = ?").run(existing.id);
    db.prepare("DELETE FROM push_subscription WHERE user_id = ?").run(existing.id);
    return "updated";
  }
  const count = Number((db.prepare("SELECT COUNT(*) AS n FROM admin_user").get() as { n: number }).n);
  if (count >= MAX_USERS) return "limit";
  db.prepare("INSERT INTO admin_user (email, password, created_at) VALUES (?, ?, ?)").run(mail, hash, now);
  markAddressUsed(db, mail);
  return "created";
}
