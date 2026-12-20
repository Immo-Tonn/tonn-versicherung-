import type { Metadata } from "next";
import { manualAction } from "@/app/(admin)/admin/actions";
import styles from "@/components/admin/admin.module.css";
import Message, { param, type SearchParams } from "@/components/admin/Message";
import { requireUser } from "@/lib/admin/session";
import { MEETING_TYPE_KEYS } from "@/lib/termin/config";
import { typeLabels } from "@/lib/termin/labels";
import { DEFAULT_MANUAL_MINUTES, MANUAL_MINUTES } from "@/lib/termin/service";
import { isDate, isTime } from "@/lib/termin/slots";
import { today } from "@/lib/termin/week";

export const metadata: Metadata = { title: "Termin eintragen" };

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const sp = await searchParams;
  const date = param(sp, "date");
  const time = param(sp, "time");
  return (
    <>
      <Message code={param(sp, "m")} />
      <h1>Termin eintragen</h1>
      <p>Nur Datum und Uhrzeit sind nötig. Ohne E-Mail-Adresse erhält niemand eine Nachricht.</p>
      <form action={manualAction} className={styles.form}>
        <div className={styles.row}>
          <label>
            Datum *
            <input name="date" type="date" required min={today()} defaultValue={isDate(date) ? date : today()} />
          </label>
          <label>
            Uhrzeit *
            <input name="time" type="time" required step={900} defaultValue={isTime(time) ? time : ""} />
          </label>
        </div>
        <label>
          Name
          <input name="name" maxLength={100} autoComplete="off" />
        </label>
        <label>
          Telefon
          <input name="phone" type="tel" maxLength={40} autoComplete="off" />
        </label>
        <label>
          E-Mail (nur dann erhält der Kunde eine Bestätigung)
          <input name="email" type="email" maxLength={200} autoComplete="off" />
        </label>
        <div className={styles.row}>
          <label>
            Art
            <select name="type" defaultValue="">
              <option value="">keine Angabe</option>
              {MEETING_TYPE_KEYS.map((k) => (
                <option key={k} value={k}>{typeLabels.de[k]}</option>
              ))}
            </select>
          </label>
          <label>
            Dauer
            <select name="minutes" defaultValue={DEFAULT_MANUAL_MINUTES}>
              {MANUAL_MINUTES.map((n) => (
                <option key={n} value={n}>{n} Minuten</option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Notiz (nur intern)
          <textarea name="note" rows={3} maxLength={1000} />
        </label>
        <button type="submit" className={styles.primary}>Termin speichern</button>
      </form>
    </>
  );
}
