import type { Metadata } from "next";
import Link from "next/link";
import { nameOf, statusClass, TerminDetails } from "@/components/admin/Actions";
import styles from "@/components/admin/admin.module.css";
import { dayLong, noon, STATUS_LABEL, time } from "@/components/admin/format";
import Message, { param, type SearchParams } from "@/components/admin/Message";
import Sheet from "@/components/admin/Sheet";
import { tr } from "@/lib/admin/lang";
import { getLang } from "@/lib/admin/lang-server";
import { requireUser } from "@/lib/admin/session";
import { BLOCKED_DATES, HOLIDAY_NAMES, TIME_ZONE } from "@/lib/termin/config";
import { typeName } from "@/lib/termin/labels";
import type { Termin } from "@/lib/termin/store";
import { utcToZoned } from "@/lib/termin/slots";
import { dayViews, filterTermine, MONTH_AHEAD_DAYS, today, TERMINE_FILTERS, type TermineFilter } from "@/lib/termin/week";

export const metadata: Metadata = { title: "Termine" };

const FILTER_LABEL: Record<TermineFilter, string> = { heute: "Heute", woche: "Diese Woche", monat: "Nächste 30 Tage", alle: "Alle kommenden", vergangen: "Vergangene" };

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const lang = await getLang();
  const x = (s: string) => tr(lang, s);
  const sp = await searchParams;
  const requested = param(sp, "f") as TermineFilter;
  const filter = TERMINE_FILTERS.includes(requested) ? requested : "monat";
  const back = filter === "monat" ? "/admin/termine" : `/admin/termine?f=${filter}`;
  const days = new Map<string, Termin[]>();
  const now = today();
  // Nächste 30 Tage: jeder Tag mit Terminen sowie alle Wochenenden und Feiertage (auch ohne Termine)
  if (filter === "monat") {
    for (const d of dayViews(now, MONTH_AHEAD_DAYS)) {
      const weekend = [0, 6].includes(new Date(`${d.date}T12:00:00Z`).getUTCDay());
      if (d.termine.length || weekend || d.closed) days.set(d.date, d.termine);
    }
  } else {
    for (const t of filterTermine(filter)) {
      const date = utcToZoned(t.start_utc, TIME_ZONE).date;
      days.set(date, [...(days.get(date) ?? []), t]);
    }
  }
  const dayNote = (date: string) => {
    const holiday = HOLIDAY_NAMES[date];
    if (holiday) return `${x("Feiertag: ")}${holiday[lang]}`;
    if (BLOCKED_DATES.includes(date)) return x("geschlossen");
    return [0, 6].includes(new Date(`${date}T12:00:00Z`).getUTCDay()) ? x("Wochenende") : "";
  };
  return (
    <>
      <Message code={param(sp, "m")} />
      <h1>{x("Termine")}</h1>
      <nav className={styles.filters} aria-label={x("Auswahl")}>
        {TERMINE_FILTERS.map((f) => (
          <Link key={f} href={f === "monat" ? "/admin/termine" : `/admin/termine?f=${f}`} prefetch={false} aria-current={f === filter ? "true" : undefined}>
            {x(FILTER_LABEL[f])}
          </Link>
        ))}
      </nav>
      {!days.size && <p className={styles.calm}>{x("Keine Termine")}</p>}
      {[...days].map(([date, termine]) => (
        <section key={date} className={styles.group}>
          <h2>
            {dayLong(noon(date), lang)}
            {date === now && <em>{x("Heute")}</em>}
            {filter === "monat" && dayNote(date) && <em>{dayNote(date)}</em>}
          </h2>
          {!termine.length && <p className={styles.dayNone}>{x("Keine Termine an diesem Tag")}</p>}
          {termine.map((t) => (
            <div key={t.id} className={styles.line}>
              <span className={styles.lineTime}>{time(t.start_utc)}</span>
              <Sheet
                lang={lang}
                title={x("Termin")}
                className={`${styles.part} ${statusClass(t.status)}`}
                trigger={
                  <>
                    <strong>{nameOf(t, lang)}</strong>
                    <br />
                    <span>{typeName(t.type, lang)} · {x(STATUS_LABEL[t.status] ?? t.status)}</span>
                  </>
                }
              >
                <TerminDetails t={t} back={back} lang={lang} actions={filter !== "vergangen"} />
              </Sheet>
            </div>
          ))}
        </section>
      ))}
    </>
  );
}
