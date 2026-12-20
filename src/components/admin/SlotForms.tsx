"use client";

import Link from "next/link";
import { manualAction, quickBlockAction } from "@/app/(admin)/admin/actions";
import styles from "./admin.module.css";

type Props = { date: string; time: string; back: string; entry?: boolean };

const addHour = (time: string) => `${String(Math.min(23, Number(time.slice(0, 2)) + 1)).padStart(2, "0")}:${time.slice(3)}`;

/** Inhalt des Fensters für eine Zeit: Sperren (ein Fingertipp) und, in der Tagesansicht, schneller Termineintrag. */
export default function SlotForms({ date, time, back, entry = true }: Props) {
  return (
    <>
      <form action={quickBlockAction} className={styles.form}>
        <input type="hidden" name="zurueck" value={back} />
        <h3>Zeit sperren</h3>
        <div className={styles.row}>
          <label>
            Tag
            <input type="date" name="date" defaultValue={date} required />
          </label>
          <label>
            Beginn
            <input type="time" name="time" defaultValue={time} step={900} required />
          </label>
        </div>
        <label>
          Notiz (optional)
          <input type="text" name="note" maxLength={200} autoComplete="off" />
        </label>
        <div className={styles.quick}>
          <button type="submit" name="dauer" value="1h">1 Std.</button>
          <button type="submit" name="dauer" value="2h">2 Std.</button>
          <button type="submit" name="dauer" value="halb">Halber Tag</button>
          <button type="submit" name="dauer" value="tag">Ganzer Tag</button>
        </div>
        <div className={styles.custom}>
          <label>
            Eigener Zeitraum bis
            <input type="time" name="bis" defaultValue={addHour(time)} step={900} />
          </label>
          <button type="submit" name="dauer" value="eigen" className={styles.secondary}>Bis dahin sperren</button>
        </div>
      </form>
      {entry && (
        <details className={styles.entry}>
          <summary className={styles.secondary}>Termin eintragen</summary>
          <form action={manualAction} className={styles.form}>
            <input type="hidden" name="zurueck" value={back} />
            <input type="hidden" name="date" value={date} />
            <div className={styles.row}>
              <label>
                Uhrzeit
                <input type="time" name="time" defaultValue={time} step={900} required />
              </label>
              <label>
                Dauer
                <select name="minutes" defaultValue="30">
                  {[15, 30, 45, 60, 90, 120, 180].map((n) => (
                    <option key={n} value={n}>{n} Min.</option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Name (optional)
              <input name="name" maxLength={100} autoComplete="off" />
            </label>
            <label>
              Telefon (optional)
              <input name="phone" type="tel" maxLength={40} autoComplete="off" />
            </label>
            <button type="submit" className={styles.primary}>Termin speichern</button>
            <Link href={`/admin/eintragen?date=${date}&time=${time}`} prefetch={false}>Alle Felder (E-Mail, Art, Notiz)</Link>
          </form>
        </details>
      )}
    </>
  );
}
