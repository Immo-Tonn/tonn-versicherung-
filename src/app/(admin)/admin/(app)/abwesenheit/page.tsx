import type { Metadata } from "next";
import { absenceAction, unblockAction } from "@/app/(admin)/admin/actions";
import styles from "@/components/admin/admin.module.css";
import { dayShort } from "@/components/admin/format";
import Message, { param, type SearchParams } from "@/components/admin/Message";
import { requireUser } from "@/lib/admin/session";
import { today, upcomingBlocks } from "@/lib/termin/week";

export const metadata: Metadata = { title: "Abwesenheit" };

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const sp = await searchParams;
  const blocks = upcomingBlocks().filter((b) => b.kind === "abwesenheit"); // stundenweise Sperren stehen in der Tagesansicht
  return (
    <>
      <Message code={param(sp, "m")} />
      <h1>Abwesenheit</h1>
      <p>Für ganze Tage und Zeiträume. In dieser Zeit bietet die Website nichts an; vorhandene Termine bleiben bestehen. Einzelne Stunden sperren Sie in der Tagesansicht.</p>
      <form action={absenceAction} className={styles.form}>
        <div className={styles.row}>
          <label>
            Von
            <input name="from" type="date" required min={today()} />
          </label>
          <label>
            Bis (leer = ein Tag)
            <input name="to" type="date" min={today()} />
          </label>
        </div>
        <label>
          Grund
          <select name="reason">
            <option>Urlaub</option>
            <option>Krank</option>
            <option>Auswärts</option>
            <option value="">Sonstiges</option>
          </select>
        </label>
        <label>
          Notiz (optional)
          <input name="note" maxLength={150} autoComplete="off" />
        </label>
        <div className={styles.row}>
          <label>
            Wiederholen
            <select name="repeat">
              <option value="">nicht</option>
              <option value="woche">jede Woche</option>
              <option value="zwei_wochen">alle 2 Wochen</option>
              <option value="monat">jeden Monat</option>
            </select>
          </label>
          <label>
            Wiederholen bis
            <input name="until" type="date" min={today()} />
          </label>
        </div>
        <button type="submit" className={styles.primary}>Zeitraum sperren</button>
      </form>

      <h2>Kommende Abwesenheiten</h2>
      {!blocks.length && <p className={styles.empty}>Keine.</p>}
      {blocks.map((b) => (
        <details key={b.id} className={`${styles.item} ${styles.blockItem}`}>
          <summary>
            <strong>
              {dayShort(b.start_utc)}
              {b.end_utc - b.start_utc > 26 * 3_600_000 ? ` – ${dayShort(b.end_utc - 1)}` : ""}
            </strong>{" "}
            · {b.note || "Abwesend"}
            {b.series_id ? " · wiederkehrend" : ""}
          </summary>
          <form action={unblockAction} className={styles.actions}>
            <input type="hidden" name="zurueck" value="/admin/abwesenheit" />
            <input type="hidden" name="id" value={b.id} />
            <button type="submit" className={styles.secondary}>{b.series_id ? "Nur diesen aufheben" : "Aufheben"}</button>
            {b.series_id && (
              <button type="submit" name="series" value={b.series_id} className={styles.danger}>Ganze Serie aufheben</button>
            )}
          </form>
        </details>
      ))}
    </>
  );
}
