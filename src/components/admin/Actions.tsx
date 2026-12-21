// Einzelheiten und Aktionen zu einem Termin oder einer Sperre (Inhalt der Fenster).
import { decideAction, unblockAction } from "@/app/(admin)/admin/actions";
import { tr, type Lang } from "@/lib/admin/lang";
import { isFullDay, type Block } from "@/lib/termin/blocks";
import { typeName } from "@/lib/termin/labels";
import type { Termin } from "@/lib/termin/store";
import styles from "./admin.module.css";
import { dayLong, dayShort, STATUS_LABEL, time } from "./format";

export const nameOf = (t: Termin, lang: Lang) => t.name || tr(lang, "Ohne Name");
export const blockLabel = (b: Block, lang: Lang) => tr(lang, b.kind === "abwesenheit" ? "Abwesend" : "Gesperrt");
export const blockRange = (b: Block, lang: Lang) =>
  isFullDay(b) ? (b.end_utc - b.start_utc > 26 * 3_600_000 ? `${dayShort(b.start_utc, lang)} – ${dayShort(b.end_utc - 1, lang)}` : tr(lang, "ganzer Tag")) : `${time(b.start_utc)}–${time(b.end_utc) === "00:00" ? "24:00" : time(b.end_utc)}`;
export const statusClass = (status: string) => (status === "bestaetigt" ? styles.ok : status === "wartet_auf_bestaetigung" ? styles.waiting : styles.off);

export function TerminDetails({ t, back, lang, actions = true }: { t: Termin; back: string; lang: Lang; actions?: boolean }) {
  const x = (s: string) => tr(lang, s);
  return (
    <>
      <p className={styles.when}>
        {dayLong(t.start_utc, lang)}, {time(t.start_utc)}–{time(t.end_utc)}
      </p>
      <p className={styles.who}>{nameOf(t, lang)}</p>
      <p className={styles.meta}>
        {typeName(t.type, lang)} · {x(STATUS_LABEL[t.status] ?? t.status)}
        {t.cancelled_by === "kunde" ? x(" vom Kunden") : ""}
        {t.source === "manual" ? x(" · von Hand eingetragen") : ""}
      </p>
      {t.phone && (
        <a className={styles.call} href={`tel:${t.phone.replace(/[^+\d]/g, "")}`}>
          {t.phone} {x("anrufen")}
        </a>
      )}
      {t.email && (
        <p className={styles.meta}>
          <a href={`mailto:${t.email}`}>{t.email}</a>
        </p>
      )}
      {t.comment && <p className={styles.meta}>{t.comment}</p>}
      {actions && t.status === "bestaetigt" && (
        <div className={styles.actions}>
          <details>
            <summary className={styles.secondary}>{x("Verschieben")}</summary>
            <form action={decideAction} className={styles.form}>
              <input type="hidden" name="id" value={t.id} />
              <input type="hidden" name="status" value="verschoben" />
              <input type="hidden" name="zurueck" value={back} />
              <p>{x(t.email ? "Der Kunde wird per E-Mail gebeten, eine neue Zeit zu wählen. Diese Zeit wird wieder buchbar." : "Keine E-Mail-Adresse: bitte rufen Sie an. Diese Zeit wird wieder buchbar.")}</p>
              {t.email && (
                <label>
                  {x("Hinweis an den Kunden (optional)")}
                  <textarea name="note" rows={3} maxLength={1000} />
                </label>
              )}
              <button type="submit" className={styles.primary}>{x("Ja, verschieben")}</button>
            </form>
          </details>
          <details>
            <summary className={styles.danger}>{x("Absagen")}</summary>
            <form action={decideAction} className={styles.form}>
              <input type="hidden" name="id" value={t.id} />
              <input type="hidden" name="status" value="abgesagt" />
              <input type="hidden" name="zurueck" value={back} />
              <p>{x(t.email ? "Der Kunde erhält eine E-Mail mit Entschuldigung und dem Link zur Terminauswahl." : "Keine E-Mail-Adresse: bitte rufen Sie an.")}</p>
              <button type="submit" className={styles.dangerSolid}>{x("Ja, absagen")}</button>
            </form>
          </details>
        </div>
      )}
    </>
  );
}

export function BlockDetails({ b, back, lang }: { b: Block; back: string; lang: Lang }) {
  const x = (s: string) => tr(lang, s);
  return (
    <>
      <p className={styles.when}>
        {dayLong(b.start_utc, lang)}, {blockRange(b, lang)}
      </p>
      <p className={styles.meta}>
        {blockLabel(b, lang)}
        {b.note ? ` · ${b.note}` : ""}
        {b.series_id ? x(" · wiederkehrend") : ""}
      </p>
      <details>
        <summary className={styles.danger}>{x("Sperre aufheben")}</summary>
        <form action={unblockAction} className={styles.form}>
          <input type="hidden" name="zurueck" value={back} />
          <input type="hidden" name="id" value={b.id} />
          <p>{x("Die Website bietet diese Zeit danach wieder an.")}</p>
          <button type="submit" className={styles.dangerSolid}>{x("Ja, aufheben")}</button>
          {b.series_id && (
            <button type="submit" name="series" value={b.series_id} className={styles.danger}>{x("Ganze Serie aufheben")}</button>
          )}
        </form>
      </details>
    </>
  );
}
