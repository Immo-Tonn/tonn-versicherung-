// Konto für den internen Bereich anlegen (oder Passwort neu setzen): npm run admin:create -- <email>
// Das Passwort wird im Terminal abgefragt (unsichtbar), nie als Argument übergeben.
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { MAX_PASSWORD, MIN_PASSWORD, saveUser } from "../src/lib/admin/account.ts";

const email = (process.argv[2] ?? "").trim();
if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(email)) {
  console.error("Aufruf: npm run admin:create -- <email>");
  process.exit(1);
}

async function readPasswords(): Promise<[string, string]> {
  let muted = false;
  const output = new Writable({
    write(chunk, _enc, done) {
      if (!muted) process.stdout.write(chunk);
      done();
    },
  });
  const rl = createInterface({ input: process.stdin, output, terminal: Boolean(process.stdin.isTTY) });
  const lines = rl[Symbol.asyncIterator]();
  const ask = async (label: string) => {
    process.stdout.write(label);
    muted = true;
    const { value } = await lines.next();
    muted = false;
    process.stdout.write("\n");
    return String(value ?? "");
  };
  const first = await ask(`Neues Passwort (mindestens ${MIN_PASSWORD} Zeichen): `);
  const second = await ask("Passwort wiederholen: ");
  rl.close();
  return [first, second];
}

const [password, repeat] = await readPasswords();
if (password.length < MIN_PASSWORD || password.length > MAX_PASSWORD) {
  console.error(`Das Passwort muss ${MIN_PASSWORD} bis ${MAX_PASSWORD} Zeichen lang sein.`);
  process.exit(1);
}
if (password !== repeat) {
  console.error("Die Passwörter stimmen nicht überein.");
  process.exit(1);
}

const path = process.env.TERMIN_DB_PATH ?? (process.env.NODE_ENV === "production" ? "/data/termin.sqlite" : ".data/termin.sqlite");
mkdirSync(dirname(path), { recursive: true });
const sqlite = (process as unknown as { getBuiltinModule: (id: string) => typeof import("node:sqlite") }).getBuiltinModule("node:sqlite");
const db = new sqlite.DatabaseSync(path);
db.exec("PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;");
const result = await saveUser(db, email, password);
db.close();
if (result === "limit") {
  console.error("Es gibt bereits zwei Konten. Für ein vorhandenes Konto dessen E-Mail-Adresse angeben.");
  process.exit(1);
}
console.log(result === "created" ? "Konto angelegt." : "Passwort neu gesetzt.");
