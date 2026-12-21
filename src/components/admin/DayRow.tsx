// Eine Zeile für Woche und Monat: Tag links, Einträge in der Mitte, "Tag öffnen" rechts.
import Link from "next/link";
import { typeName } from "@/lib/termin/labels";
import { tr, type Lang } from "@/lib/admin/lang";
import type { DayView } from "@/lib/termin/week";
import { blockLabel, blockRange, nameOf, statusClass } from "./Actions";
import styles from "./admin.module.css";
import { dayShort, noon, STATUS_LABEL, time, weekdayShort } from "./format";

export default function DayRow({ day, today, lang, compact = false }: { day: DayView; today: string; lang: Lang; compact?: boolean }) {
  const x = (s: string) => tr(lang, s);
  const at = noon(day.date);
  return (
    <div id={`d-${day.date}`} className={`${styles.dayRow} ${compact && !day.termine.length && !day.blocks.length ? styles.slimRow : ""} ${day.date === today ? styles.todayRow : ""} ${day.date < today ? styles.pastRow : ""}`}>
      <div className={styles.dayName}>
        <b>{weekdayShort(at, lang)}</b>
        <span>{day.date.slice(8)}.{day.date.slice(5, 7)}.</span>
        {day.date === today && <em>{x("Heute")}</em>}
      </div>
      <ul className={styles.entries}>
        {day.termine.map((t) => (
          <li key={t.id} className={`${styles.entryLine} ${statusClass(t.status)}`}>
            <strong>{time(t.start_utc)}</strong> {nameOf(t, lang)} <span>· {typeName(t.type, lang)}{t.status === "bestaetigt" ? "" : ` · ${x(STATUS_LABEL[t.status])}`}</span>
          </li>
        ))}
        {day.blocks.map((b) => (
          <li key={b.id} className={`${styles.entryLine} ${styles.blockItem}`}>
            <strong>{blockRange(b, lang)}</strong> {blockLabel(b, lang)} {b.note && <span>· {b.note}</span>}
          </li>
        ))}
        {!day.termine.length && !day.blocks.length && <li className={styles.none}>{day.closed ? x("Feiertag") : "–"}</li>}
      </ul>
      <Link href={`/admin/tag?d=${day.date}`} prefetch={false} className={styles.open} aria-label={`${x("Tag öffnen: ")}${dayShort(at, lang)}`}>
        {x("Tag öffnen")}
      </Link>
    </div>
  );
}
