// Tägliche Sicherung: Zeitpunkt (ab 03:00), einmal pro Tag, lesbare Kopie, Aufbewahrung 14 Tage.
import assert from "node:assert/strict";
import { mkdtempSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const dir = mkdtempSync(join(tmpdir(), "termin-backup-"));
process.env.TERMIN_DB_PATH = join(dir, "termin.sqlite");
process.env.TERMIN_MAIL_MODE = "test";
process.env.TERMIN_SECRET = "test-secret-test-secret-test-secret-0123";

const store = await import("./store.ts");
const service = await import("./service.ts");
const backup = await import("./backup.ts");
const { zonedToUtc } = await import("./slots.ts");

const at = (date: string, time: string) => zonedToUtc(date, time, "Europe/Berlin");
const files = () => readdirSync(backup.backupDir()).filter((f) => f.endsWith(".sqlite")).sort();

test("vor 03:00 keine Sicherung, danach genau eine pro Tag", async () => {
  await service.manualEntry({ date: "2027-01-12", time: "10:00", name: "Erika Muster" }, at("2027-01-04", "09:00"));
  assert.equal(backup.runBackup(at("2027-01-05", "02:59")), null);
  assert.equal(backup.runBackup(at("2027-01-05", "03:00")), "termin-2027-01-05.sqlite");
  assert.equal(backup.runBackup(at("2027-01-05", "15:00")), null);
  assert.deepEqual(files(), ["termin-2027-01-05.sqlite"]);
  assert.equal(statSync(join(backup.backupDir(), files()[0])).mode & 0o777, 0o600);
});

test("die Kopie ist eine lesbare Datenbank mit den Terminen", () => {
  const sqlite = (process as unknown as { getBuiltinModule: (id: string) => typeof import("node:sqlite") }).getBuiltinModule("node:sqlite");
  const copy = new sqlite.DatabaseSync(join(backup.backupDir(), "termin-2027-01-05.sqlite"), { readOnly: true });
  const row = copy.prepare("SELECT COUNT(*) AS n FROM termin").get() as { n: number };
  copy.close();
  assert.equal(row.n, 1);
});

test("Kopien älter als 14 Tage werden gelöscht, fremde Dateien bleiben", () => {
  writeFileSync(join(backup.backupDir(), "termin-2026-12-01.sqlite"), "alt");
  writeFileSync(join(backup.backupDir(), "notiz.txt"), "bleibt");
  assert.equal(backup.runBackup(at("2027-01-20", "03:10")), "termin-2027-01-20.sqlite");
  assert.deepEqual(files(), ["termin-2027-01-20.sqlite"]);
  assert.ok(readdirSync(backup.backupDir()).includes("notiz.txt"));
  store.closeStore();
});
