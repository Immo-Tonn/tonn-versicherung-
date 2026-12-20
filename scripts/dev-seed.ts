// Testdaten in die LOKALE Datenbank schreiben: npm run dev:seed
// Andere lokale Datei: TERMIN_DB_PATH=.data/admin.sqlite npm run dev:seed. Wird nicht in das Produktions-Image kopiert.
import { seedDemo, seedTarget } from "../src/lib/termin/seed.ts";
import { getDb } from "../src/lib/termin/store.ts";

try {
  const path = seedTarget(process.env, process.cwd());
  process.env.TERMIN_DB_PATH = path;
  const n = seedDemo();
  const accounts = (getDb().prepare("SELECT COUNT(*) AS n FROM admin_user").get() as { n: number }).n;
  console.log(`Testdaten angelegt: ${n.termine} Termine, ${n.blocks} Sperren in ${path}\nKonten bleiben unverändert (${accounts} vorhanden). Löschen nur mit: npm run dev:reset -- --yes`);
} catch (e) {
  console.error((e as Error).message);
  process.exit(1);
}
