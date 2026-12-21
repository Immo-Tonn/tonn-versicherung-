// Lokale Datenbank bewusst löschen (Konten, Termine, Einstellungen): npm run dev:reset -- --yes
// Nur für die Entwicklung. dev:seed und ein Neustart löschen nie Konten; nur dieser Befehl tut es.
import { existsSync, rmSync } from "node:fs";
import { seedTarget } from "../src/lib/termin/seed.ts";

try {
  const path = seedTarget(process.env, process.cwd());
  if (!process.argv.includes("--yes")) throw new Error(`Das löscht ${path} mit allen Konten und Terminen. Zum Bestätigen: npm run dev:reset -- --yes`);
  const gone = [path, `${path}-wal`, `${path}-shm`].filter((f) => existsSync(f));
  gone.forEach((f) => rmSync(f));
  console.log(gone.length ? `Gelöscht: ${gone.join(", ")}` : `Nichts zu löschen: ${path} gibt es nicht.`);
} catch (e) {
  console.error((e as Error).message);
  process.exit(1);
}
