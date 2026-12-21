// Lokales Konto für den internen Bereich anlegen oder Passwort neu setzen: npm run dev:account -- <email> <passwort>
// Nur für die Entwicklung: nicht in der Produktion und nur für eine Datenbank im Ordner .data (gleiche Datei wie npm run dev:seed).
// Das Passwort steht hier als Argument im Terminal-Verlauf; für echte Konten npm run admin:create nutzen.
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { MAX_PASSWORD, MIN_PASSWORD, normalizeEmail, saveUser } from "../src/lib/admin/account.ts";
import { seedTarget } from "../src/lib/termin/seed.ts";

const [emailArg = "", password = ""] = process.argv.slice(2);
const email = normalizeEmail(emailArg);
try {
  const path = seedTarget(process.env, process.cwd());
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(email) || password.length < MIN_PASSWORD || password.length > MAX_PASSWORD)
    throw new Error(`Aufruf: npm run dev:account -- <email> <passwort>  (Passwort ${MIN_PASSWORD} bis ${MAX_PASSWORD} Zeichen)`);
  mkdirSync(dirname(path), { recursive: true });
  const sqlite = (process as unknown as { getBuiltinModule: (id: string) => typeof import("node:sqlite") }).getBuiltinModule("node:sqlite");
  const db = new sqlite.DatabaseSync(path);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;");
  const result = await saveUser(db, email, password);
  const accounts = (db.prepare("SELECT email FROM admin_user ORDER BY id").all() as { email: string }[]).map((r) => r.email);
  db.close();
  if (result === "limit") throw new Error(`Es gibt schon zwei Konten (${accounts.join(", ")}). Nimm eine dieser Adressen oder lösche die Testdatenbank mit npm run dev:reset -- --yes.`);
  console.log(`${result === "created" ? "Konto angelegt" : "Passwort neu gesetzt"}: ${email}\nDatenbank: ${path}\nKonten dort: ${accounts.join(", ")}`);
} catch (e) {
  console.error((e as Error).message);
  process.exit(1);
}
