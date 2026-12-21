// Anmeldung, Begrenzung, Passwort-Rücksetzen, E-Mail-Änderung, Schutz der Seiten. Datenbank im Speicher, keine echten E-Mails.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { beforeEach, test } from "node:test";

process.env.TERMIN_DB_PATH = ":memory:";
process.env.TERMIN_MAIL_MODE = "test";
process.env.ADMIN_ALLOWED_EMAILS = " Neu-Eins@example.org , neu-zwei@example.org,neu-drei@example.org";

const store = await import("../termin/store.ts");
const auth = await import("./auth.ts");
const { saveUser, hashPassword, verifyPassword } = await import("./account.ts");
const { loginRedirect, LOGIN_PATH, cookieSecure } = await import("./guard.ts");
const { seedDemo, seedTarget } = await import("../termin/seed.ts");
const { outbox } = await import("../termin/mail.ts");

const now = Date.UTC(2027, 0, 4, 9);
const MIN = 60_000;
const PW = "testpasswort-nur-fuer-tests";
const MAIL = "buero@example.org";
let ipCounter = 0;
const ip = () => `192.0.2.${++ipCounter}`;

beforeEach(async () => {
  store.closeStore();
  auth.resetLimits();
  outbox().length = 0;
  await saveUser(store.getDb(), MAIL, PW, now);
});

const linkToken = () => outbox().at(-1)!.text.match(/\?t=(\S+)/)![1];

test("Passwort wird nur als scrypt-Hash gespeichert", async () => {
  const row = store.getDb().prepare("SELECT password FROM admin_user").get() as { password: string };
  assert.match(row.password, /^scrypt\$32768\$8\$1\$/);
  assert.ok(!row.password.includes(PW));
  const h = await hashPassword(PW);
  assert.notEqual(h, row.password); // eigenes Salz
  assert.equal(await verifyPassword(PW, h), true);
  assert.equal(await verifyPassword("anders", h), false);
});

test("Anmeldung, Sitzung 30 Tage, Abmelden", async () => {
  const r = await auth.login(`  ${MAIL.toUpperCase()} `, PW, ip(), now);
  assert.ok(r.ok);
  assert.equal(r.expires, now + 30 * 86_400_000);
  assert.equal(auth.sessionUser(r.token, now)!.email, MAIL);
  assert.equal(auth.sessionUser(r.token, now + 31 * 86_400_000), null);
  assert.equal(auth.sessionUser("erfunden", now), null);
  const stored = store.getDb().prepare("SELECT hash FROM admin_session").get() as { hash: string };
  assert.notEqual(stored.hash, r.token);
  auth.logout(r.token);
  assert.equal(auth.sessionUser(r.token, now), null);
});

test("Falsches Passwort und unbekannte Adresse: dieselbe Antwort", async () => {
  const a = await auth.login(MAIL, "falsch-falsch", ip(), now);
  const b = await auth.login("niemand@example.org", PW, ip(), now);
  assert.deepEqual(a, { ok: false, error: "credentials" });
  assert.deepEqual(b, a);
});

test("Begrenzung je E-Mail-Adresse und je IP", async () => {
  for (let i = 0; i < 5; i++) await auth.login(MAIL, "falsch-falsch", ip(), now + i);
  assert.deepEqual(await auth.login(MAIL, PW, ip(), now + 10), { ok: false, error: "rate" }); // auch mit richtigem Passwort
  assert.ok((await auth.login(MAIL, PW, ip(), now + 16 * MIN)).ok);

  const one = "198.51.100.9";
  for (let i = 0; i < 15; i++) await auth.login(`x${i}@example.org`, "falsch-falsch", one, now);
  assert.deepEqual(await auth.login(MAIL, PW, one, now + 1), { ok: false, error: "rate" });
});

test("Passwort zurücksetzen: Link nur einmal, alte Sitzungen enden", async () => {
  const session = await auth.login(MAIL, PW, ip(), now);
  assert.ok(session.ok);
  await auth.requestPasswordReset("niemand@example.org", ip(), now);
  assert.equal(outbox().length, 0);
  await auth.requestPasswordReset(MAIL, ip(), now);
  assert.equal(outbox().length, 1);
  const token = linkToken();
  assert.ok(auth.checkLink(token, "reset", now + 59 * MIN));
  assert.equal(await auth.resetPassword(token, "neues-testpasswort", now + MIN), true);
  assert.equal(await auth.resetPassword(token, "noch-ein-testpasswort", now + 2 * MIN), false);
  assert.equal(auth.sessionUser(session.token, now + 2 * MIN), null);
  assert.equal((await auth.login(MAIL, PW, ip(), now + 3 * MIN)).ok, false);
  assert.equal((await auth.login(MAIL, "neues-testpasswort", ip(), now + 3 * MIN)).ok, true);
});

test("Passwort zurücksetzen: Link läuft nach 60 Minuten ab", async () => {
  await auth.requestPasswordReset(MAIL, ip(), now);
  const token = linkToken();
  assert.equal(auth.checkLink(token, "reset", now + 61 * MIN), null);
  assert.equal(await auth.resetPassword(token, "neues-testpasswort", now + 61 * MIN), false);
  assert.equal(auth.checkLink("erfunden", "reset", now), null);
});

test("Passwort ändern und E-Mail ändern (neue Adresse bestätigen)", async () => {
  const a = await auth.login(MAIL, PW, ip(), now);
  const b = await auth.login(MAIL, PW, ip(), now);
  assert.ok(a.ok && b.ok);
  const { id } = auth.sessionUser(a.token, now)!;
  assert.equal(await auth.changePassword(id, "falsch-falsch", "neues-testpasswort", a.token, now), false);
  assert.equal(await auth.changePassword(id, PW, "neues-testpasswort", a.token, now), true);
  assert.ok(auth.sessionUser(a.token, now));
  assert.equal(auth.sessionUser(b.token, now), null);

  assert.equal(await auth.requestEmailChange(id, "falsch-falsch", "neu@example.org", now), "password");
  assert.equal(await auth.requestEmailChange(id, "neues-testpasswort", "neu@example.org", now), "sent");
  assert.equal(outbox().at(-1)!.to, "neu@example.org");
  assert.equal(auth.sessionUser(a.token, now)!.email, MAIL); // erst nach Bestätigung
  const token = linkToken();
  assert.equal(auth.confirmEmailChange(token, now + MIN), true);
  assert.equal(auth.confirmEmailChange(token, now + MIN), false);
  assert.equal(auth.sessionUser(a.token, now + MIN)!.email, "neu@example.org");
});

test("Höchstens zwei Konten; vorhandenes Konto bekommt neues Passwort", async () => {
  assert.equal(await saveUser(store.getDb(), "zwei@example.org", PW), "created");
  assert.equal(await saveUser(store.getDb(), "drei@example.org", PW), "limit");
  assert.equal(await saveUser(store.getDb(), MAIL, "anderes-testpasswort"), "updated");
});

test("Ohne Anmeldung führt jede Seite unter /admin zur Anmeldung", () => {
  for (const p of ["/admin", "/admin/", "/admin/woche", "/admin/termine", "/admin/eintragen", "/admin/abwesenheit", "/admin/einstellungen", "/admin/unbekannt"]) {
    assert.equal(loginRedirect(p, false), LOGIN_PATH, p);
    assert.equal(loginRedirect(p, true), null, p);
  }
  for (const p of ["/admin/login", "/admin/passwort-vergessen", "/admin/passwort-neu", "/admin/registrieren", "/admin/passwort-festlegen", "/admin/email-bestaetigen", "/", "/termin", "/administration"]) assert.equal(loginRedirect(p, false), null, p);
  assert.equal(auth.sessionUser(undefined, now), null);
});

const FIRST = "neu-eins@example.org";
const empty = () => store.getDb().exec("DELETE FROM admin_user; DELETE FROM admin_used_address;");

test("Erstregistrierung: freigeschaltete Adresse erhält den Link, legt das Konto an und ist angemeldet", async () => {
  empty();
  await auth.requestRegistration("NEU-EINS@example.org", ip(), now);
  assert.equal(outbox().length, 1);
  assert.equal(outbox()[0].to, FIRST);
  assert.match(outbox()[0].text, /\/admin\/passwort-festlegen\?t=/);
  const token = linkToken();
  assert.ok(auth.checkLink(token, "register", now + 59 * MIN));
  assert.equal(auth.checkLink(token, "reset", now), null); // Zweck ist festgelegt
  const session = await auth.completeRegistration(token, PW, now + MIN);
  assert.ok(session);
  assert.equal(auth.sessionUser(session.token, now + MIN)!.email, FIRST);
  assert.ok((await auth.login(FIRST, PW, ip(), now + 2 * MIN)).ok);
});

test("Erstregistrierung: fremde Adresse erhält nichts und kann kein Konto anlegen", async () => {
  empty();
  await auth.requestRegistration("fremd@example.org", ip(), now);
  assert.equal(outbox().length, 0);
  const list = process.env.ADMIN_ALLOWED_EMAILS;
  process.env.ADMIN_ALLOWED_EMAILS = "";
  await auth.requestRegistration(FIRST, ip(), now);
  assert.equal(outbox().length, 0); // ohne Liste keine Registrierung
  process.env.ADMIN_ALLOWED_EMAILS = list;
});

test("Erstregistrierung: Link nur einmal, nach 60 Minuten ungültig, neuer Link ersetzt nur den eigenen", async () => {
  empty();
  await auth.requestRegistration(FIRST, ip(), now);
  const first = linkToken();
  await auth.requestRegistration("neu-zwei@example.org", ip(), now);
  const second = linkToken();
  assert.ok(auth.checkLink(first, "register", now)); // Link der anderen Adresse bleibt
  assert.equal(await auth.completeRegistration(first, PW, now + 61 * MIN), null);
  assert.ok(await auth.completeRegistration(second, PW, now + MIN));
  assert.equal(await auth.completeRegistration(second, PW, now + MIN), null);
});

test("Erneute Registrierung derselben Adresse: kein zweites Konto, nur Link zum Zurücksetzen", async () => {
  empty();
  await auth.requestRegistration(FIRST, ip(), now);
  assert.ok(await auth.completeRegistration(linkToken(), PW, now));
  outbox().length = 0;
  await auth.requestRegistration(FIRST, ip(), now + MIN);
  assert.equal(outbox().length, 1);
  assert.match(outbox()[0].text, /\/admin\/passwort-neu\?t=/);
  assert.equal(Number((store.getDb().prepare("SELECT COUNT(*) AS n FROM admin_user").get() as { n: number }).n), 1);
});

test("Höchstens zwei Konten, auch wenn mehr Adressen freigeschaltet sind; Anfragen sind begrenzt", async () => {
  empty();
  for (const mail of [FIRST, "neu-zwei@example.org"]) {
    await auth.requestRegistration(mail, ip(), now);
    assert.ok(await auth.completeRegistration(linkToken(), PW, now));
  }
  outbox().length = 0;
  await auth.requestRegistration("neu-drei@example.org", ip(), now);
  assert.equal(outbox().length, 0);

  empty();
  auth.resetLimits();
  const one = "198.51.100.20";
  for (let i = 0; i < 6; i++) await auth.requestRegistration("neu-drei@example.org", one, now + i);
  assert.equal(outbox().length, 3); // je Adresse höchstens 3 in 15 Minuten
});

test("Bestehende Konten brauchen die Liste nicht: Zurücksetzen und E-Mail-Änderung funktionieren", async () => {
  assert.ok(!process.env.ADMIN_ALLOWED_EMAILS!.includes(MAIL)); // das Konto aus beforeEach steht nicht auf der Liste
  await auth.requestPasswordReset(MAIL, ip(), now);
  assert.equal(await auth.resetPassword(linkToken(), "neues-testpasswort", now), true);
  const session = await auth.login(MAIL, "neues-testpasswort", ip(), now);
  assert.ok(session.ok);
  const { id } = auth.sessionUser(session.token, now)!;
  assert.equal(await auth.requestEmailChange(id, "neues-testpasswort", "ganz-neu@example.org", now), "sent");
  assert.equal(auth.confirmEmailChange(linkToken(), now), true);
});

test("Nach der E-Mail-Änderung gilt nur die neue Adresse; die alte kann sich auch nicht neu registrieren", async () => {
  empty();
  await auth.requestRegistration(FIRST, ip(), now);
  const session = (await auth.completeRegistration(linkToken(), PW, now))!;
  const { id } = auth.sessionUser(session.token, now)!;
  await auth.requestEmailChange(id, PW, "ganz-neu@example.org", now);
  assert.equal(auth.confirmEmailChange(linkToken(), now), true);
  assert.deepEqual(await auth.login(FIRST, PW, ip(), now), { ok: false, error: "credentials" });
  assert.ok((await auth.login("ganz-neu@example.org", PW, ip(), now)).ok);
  outbox().length = 0;
  await auth.requestPasswordReset(FIRST, ip(), now + 20 * MIN);
  await auth.requestRegistration(FIRST, ip(), now + 20 * MIN);
  assert.equal(outbox().length, 0);
  await auth.requestPasswordReset("ganz-neu@example.org", ip(), now + 20 * MIN);
  assert.equal(outbox().length, 1);
});

test("Passwort festlegen mit fremder Adresse: keine E-Mail, kein Link, kein Konto; freigeschaltete Adresse als Gegenprobe", async () => {
  empty();
  const count = (table: string) => Number((store.getDb().prepare(`SELECT COUNT(*) AS n FROM ${table}`).get() as { n: number }).n);
  const answer = await auth.requestRegistration("fremd@example.org", ip(), now);
  assert.equal(outbox().length, 0);
  assert.equal(count("admin_token"), 0);
  assert.equal(count("admin_user"), 0);
  assert.equal(await auth.completeRegistration("erfunden", PW, now), null);
  assert.equal(count("admin_user"), 0);
  // die Funktion gibt in beiden Fällen dasselbe zurück (nichts); die Seite kann also nicht unterscheiden
  assert.equal(await auth.requestRegistration(FIRST, ip(), now), answer);
  assert.equal(outbox().length, 1);
});

// ---- E-Mail-Schreibweise ----
test("E-Mail: beim Anlegen und Anmelden gleich behandelt (Leerzeichen, Groß-/Kleinschreibung)", async () => {
  assert.equal(await saveUser(store.getDb(), "  Chef@Example.ORG ", PW, now), "created");
  assert.equal(await saveUser(store.getDb(), "chef@example.org", PW, now), "updated"); // kein zweites Konto
  const row = store.getDb().prepare("SELECT email FROM admin_user WHERE email LIKE 'chef%'").all() as { email: string }[];
  assert.deepEqual(row, [{ email: "chef@example.org" }]);
  for (const typed of ["chef@example.org", "  CHEF@EXAMPLE.ORG", "Chef@Example.org \t"]) assert.ok((await auth.login(typed, PW, ip(), now)).ok, typed);
});

test("E-Mail: Erstregistrierung mit anderer Schreibweise als in ADMIN_ALLOWED_EMAILS legt eine kleingeschriebene Adresse an", async () => {
  await auth.requestRegistration("  NEU-EINS@Example.Org ", ip(), now);
  const mail = outbox().at(-1)!;
  assert.equal(mail.to, "neu-eins@example.org");
  const session = await auth.completeRegistration(linkToken(), "ein-neues-passwort", now);
  assert.ok(session);
  assert.equal((store.getDb().prepare("SELECT email FROM admin_user WHERE id = ?").get(auth.sessionUser(session.token, now)!.id) as { email: string }).email, "neu-eins@example.org");
  assert.ok((await auth.login("NEU-EINS@EXAMPLE.ORG ", "ein-neues-passwort", ip(), now)).ok);
});

// ---- Regression: Konten bleiben bei dev:seed und Neustart erhalten ----
test("dev:seed lässt Konten, Sitzungen und Einmal-Links unberührt", async () => {
  const login = await auth.login(MAIL, PW, ip(), now);
  assert.ok(login.ok);
  await auth.requestPasswordReset(MAIL, ip(), now);
  const before = ["admin_user", "admin_session", "admin_token", "admin_used_address"].map((t) => (store.getDb().prepare(`SELECT COUNT(*) AS n FROM ${t}`).get() as { n: number }).n);
  seedDemo(now);
  seedDemo(now); // zweiter Lauf ersetzt nur die Testdaten
  const after = ["admin_user", "admin_session", "admin_token", "admin_used_address"].map((t) => (store.getDb().prepare(`SELECT COUNT(*) AS n FROM ${t}`).get() as { n: number }).n);
  assert.deepEqual(after, before);
  assert.ok((await auth.login(MAIL, PW, ip(), now)).ok, "Konto nach dev:seed noch da");
});

test("Alle lokalen Befehle (dev:seed, dev:account, dev:reset) nutzen dieselbe Datenbankdatei", () => {
  assert.equal(seedTarget({}, "/p"), "/p/.data/termin.sqlite");
  for (const f of ["dev-seed", "dev-account", "dev-reset"]) assert.match(readFileSync(`scripts/${f}.ts`, "utf8"), /seedTarget\(process\.env, process\.cwd\(\)\)/, f);
  assert.throws(() => seedTarget({ NODE_ENV: "production" }, "/p"), /Produktion/);
});

// ---- Regression: Sitzungs-Cookie auf http://localhost ----
test("Cookie ist Secure, außer bei lokaler Entwicklung über http", () => {
  assert.equal(cookieSecure("tonn-versicherung.de", null), true);
  assert.equal(cookieSecure("tonn-versicherung.de", "http"), true);
  assert.equal(cookieSecure("localhost:3200", null), false);
  assert.equal(cookieSecure("127.0.0.1:3200", "http"), false);
  assert.equal(cookieSecure("[::1]:3200", undefined), false);
  assert.equal(cookieSecure("localhost:3200", "https"), true);
  assert.equal(cookieSecure("localhost.evil.example", null), true);
  assert.equal(cookieSecure(null, null), true);
});
