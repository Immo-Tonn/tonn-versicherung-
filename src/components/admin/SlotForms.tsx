"use client";

import Link from "next/link";
import { manualAction, quickBlockAction } from "@/app/(admin)/admin/actions";
import { tr, type Lang } from "@/lib/admin/lang";
import { MANUAL_MINUTES } from "@/lib/termin/minutes";
import styles from "./admin.module.css";

type Props = { date: string; time: string; back: string; entry?: boolean; lang: Lang };

const addHour = (time: string) => `${String(Math.min(23, Number(time.slice(0, 2)) + 1)).padStart(2, "0")}:${time.slice(3)}`;

/** Inhalt des Fensters für eine Zeit: Sperren (ein Fingertipp) und, in der Tagesansicht, schneller Termineintrag. */
export default function SlotForms({ date, time, back, entry = true, lang }: Props) {
  const t = (s: string) => tr(lang, s);
  return (
    <>
      <form action={quickBlockAction} className={styles.form}>
        <input type="hidden" name="zurueck" value={back} />
        <h3>{t("Zeit sperren")}</h3>
        <div className={styles.row}>
          <label>
            {t("Tag")}
            <input type="date" name="date" defaultValue={date} required />
          </label>
          <label>
            {t("Beginn")}
            <input type="time" name="time" defaultValue={time} step={300} required />
          </label>
        </div>
        <label>
          {t("Notiz (optional)")}
          <input type="text" name="note" maxLength={200} autoComplete="off" />
        </label>
        <div className={styles.quick}>
          <button type="submit" name="dauer" value="1h">{t("1 Std.")}</button>
          <button type="submit" name="dauer" value="2h">{t("2 Std.")}</button>
          <button type="submit" name="dauer" value="halb">{t("Halber Tag")}</button>
          <button type="submit" name="dauer" value="tag">{t("Ganzer Tag")}</button>
        </div>
        <div className={styles.custom}>
          <label>
            {t("Eigener Zeitraum bis")}
            <input type="time" name="bis" defaultValue={addHour(time)} step={300} />
          </label>
          <button type="submit" name="dauer" value="eigen" className={styles.secondary}>{t("Bis dahin sperren")}</button>
        </div>
      </form>
      {entry && (
        <details className={styles.entry}>
          <summary className={styles.secondary}>{t("Termin eintragen")}</summary>
          <form action={manualAction} className={styles.form}>
            <input type="hidden" name="zurueck" value={back} />
            <input type="hidden" name="date" value={date} />
            <div className={styles.row}>
              <label>
                {t("Uhrzeit")}
                <input type="time" name="time" defaultValue={time} step={300} required />
              </label>
              <label>
                {t("Dauer")}
                <select name="minutes" defaultValue="30">
                  {MANUAL_MINUTES.map((n) => (
                    <option key={n} value={n}>{n} {t("Min.")}</option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              {t("Name (optional)")}
              <input name="name" maxLength={100} autoComplete="off" />
            </label>
            <label>
              {t("Telefon (optional)")}
              <input name="phone" type="tel" maxLength={40} autoComplete="off" />
            </label>
            <button type="submit" className={styles.primary}>{t("Termin speichern")}</button>
            <Link href={`/admin/eintragen?date=${date}&time=${time}`} prefetch={false}>{t("Alle Felder (E-Mail, Art, Notiz)")}</Link>
          </form>
        </details>
      )}
    </>
  );
}
