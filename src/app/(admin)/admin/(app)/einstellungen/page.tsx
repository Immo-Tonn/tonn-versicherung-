import type { Metadata } from "next";
import { emailAction, logoutAction, passwordAction, settingsAction } from "@/app/(admin)/admin/actions";
import styles from "@/components/admin/admin.module.css";
import PasswordField from "@/components/admin/PasswordField";
import Message, { param, type SearchParams } from "@/components/admin/Message";
import PushSettings from "@/components/admin/PushSettings";
import { tr } from "@/lib/admin/lang";
import { getLang } from "@/lib/admin/lang-server";
import { requireUser } from "@/lib/admin/session";
import { vapidConfig } from "@/lib/push/push";
import { BUFFER_CHOICES, HOLD_CHOICES, MAX_WINDOWS_PER_DAY, readSettings } from "@/lib/termin/settings";
import { getDb } from "@/lib/termin/store";

export const metadata: Metadata = { title: "Einstellungen" };

const DAYS: [number, string][] = [[1, "Montag"], [2, "Dienstag"], [3, "Mittwoch"], [4, "Donnerstag"], [5, "Freitag"], [6, "Samstag"], [0, "Sonntag"]];

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser();
  const lang = await getLang();
  const x = (s: string) => tr(lang, s);
  const sp = await searchParams;
  const s = readSettings(getDb());
  const vapid = vapidConfig();
  return (
    <>
      <Message code={param(sp, "m")} />
      <h1>{x("Einstellungen")}</h1>

      <h2>{x("Zeiten für die Online-Buchung")}</h2>
      <p>
        {x("Nur in diesen Fenstern bietet die Website Termine an. Leere Felder = kein Fenster.")}
      </p>
      <form action={settingsAction} className={styles.form}>
        <fieldset className={styles.windows}>
          <legend>{x("Mittagspause (jeden Tag)")}</legend>
          <div key={s.pause?.join("-") ?? ""} className={styles.row}>
            <label>
              {x("von")}
              <input type="time" name="pause-from" step={900} defaultValue={s.pause?.[0] ?? ""} />
            </label>
            <label>
              {x("bis")}
              <input type="time" name="pause-to" step={900} defaultValue={s.pause?.[1] ?? ""} />
            </label>
          </div>
        </fieldset>
        {DAYS.map(([day, label]) => {
          const list = s.windows[day] ?? [];
          // gespeicherte Fenster und ein leeres Feld zeigen; weitere erscheinen nach dem Speichern
          const rows = Math.min(MAX_WINDOWS_PER_DAY, list.length + 1);
          return (
            <fieldset key={day} className={styles.windows}>
              <legend>{x(label)}</legend>
              {Array.from({ length: rows }, (_, i) => (
                <div key={`${i}-${list[i]?.join("-") ?? ""}`} className={styles.row}>
                  <label>
                    {x("von")}
                    <input type="time" name={`from-${day}-${i}`} step={900} defaultValue={list[i]?.[0] ?? ""} />
                  </label>
                  <label>
                    {x("bis")}
                    <input type="time" name={`to-${day}-${i}`} step={900} defaultValue={list[i]?.[1] ?? ""} />
                  </label>
                </div>
              ))}
            </fieldset>
          );
        })}
        <div className={styles.row}>
          <label>
            {x("Puffer zwischen Terminen")}
            <select name="buffer" defaultValue={s.bufferMinutes}>
              {BUFFER_CHOICES.map((n) => (
                <option key={n} value={n}>{n} {x("Min.")}</option>
              ))}
            </select>
          </label>
          <label>
            {x("Reservierung für Kunden")}
            <select name="hold" defaultValue={s.holdMinutes}>
              {HOLD_CHOICES.map((n) => (
                <option key={n} value={n}>{n} {x("Min.")}</option>
              ))}
            </select>
          </label>
        </div>
        <button type="submit" className={styles.primary}>{x("Speichern")}</button>
      </form>

      <h2>{x("Passwort ändern")}</h2>
      <form action={passwordAction} className={styles.form}>
        <PasswordField label={x("Aktuelles Passwort")} name="current" autoComplete="current-password" lang={lang} />
        <PasswordField label={x("Neues Passwort (mindestens 10 Zeichen)")} name="password" autoComplete="new-password" minLength={10} lang={lang} />
        <PasswordField label={x("Neues Passwort wiederholen")} name="repeat" autoComplete="new-password" minLength={10} lang={lang} />
        <button type="submit" className={styles.secondary}>{x("Passwort ändern")}</button>
      </form>

      <h2>{x("E-Mail ändern")}</h2>
      <p>{x("Angemeldet als ")}{user.email}</p>
      <form action={emailAction} className={styles.form}>
        <label>
          {x("Neue E-Mail-Adresse")}
          <input type="email" name="email" required maxLength={200} autoComplete="email" />
        </label>
        <PasswordField label={x("Aktuelles Passwort")} name="current" autoComplete="current-password" lang={lang} />
        <button type="submit" className={styles.secondary}>{x("Bestätigungslink senden")}</button>
      </form>

      <h2>{x("Benachrichtigungen")}</h2>
      <p>{x("Wenn ein Kunde einen Termin bestätigt oder absagt. Sie bleiben auf dem Gerät eingeschaltet, bis Sie sie hier ausschalten, auch nach dem Abmelden.")}</p>
      {vapid ? <PushSettings publicKey={vapid.publicKey} lang={lang} /> : <p className={styles.error}>{x("Auf dem Server noch nicht eingerichtet (VAPID-Schlüssel fehlen).")}</p>}

      <h3>{x("iPhone und iPad (ab iOS 16.4)")}</h3>
      <p>{x("Benachrichtigungen funktionieren nur, wenn die Seite auf dem Home-Bildschirm liegt:")}</p>
      <ol className={styles.steps}>
        <li>{x("Diese Seite in Safari öffnen.")}</li>
        <li>{x("Auf „Teilen“ tippen (Quadrat mit Pfeil nach oben).")}</li>
        <li>{x("„Zum Home-Bildschirm“ wählen.")}</li>
        <li>{x("„TONN Intern“ über das neue Symbol öffnen und noch einmal anmelden.")}</li>
        <li>{x("Unter „Einstellungen“ auf „Benachrichtigungen aktivieren“ tippen und erlauben.")}</li>
      </ol>
      <h3>Android</h3>
      <p>{x("In Chrome das Menü ⋮ öffnen und „App installieren“ bzw. „Zum Startbildschirm hinzufügen“ wählen.")}</p>

      <form action={logoutAction} className={styles.form}>
        <button type="submit" className={styles.danger}>{x("Abmelden")}</button>
      </form>
    </>
  );
}
