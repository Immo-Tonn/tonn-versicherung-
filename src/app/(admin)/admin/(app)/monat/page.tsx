import type { Metadata } from "next";
import Link from "next/link";
import styles from "@/components/admin/admin.module.css";
import DayRow from "@/components/admin/DayRow";
import { dayShort, noon } from "@/components/admin/format";
import { param, type SearchParams } from "@/components/admin/Message";
import { tr } from "@/lib/admin/lang";
import { getLang } from "@/lib/admin/lang-server";
import { locale } from "@/lib/admin/lang";
import { requireUser } from "@/lib/admin/session";
import { addMonth } from "@/lib/termin/calendar";
import { dayViews, monthWeeks, today } from "@/lib/termin/week";

export const metadata: Metadata = { title: "Monat" };

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const lang = await getLang();
  const x = (s: string) => tr(lang, s);
  const sp = await searchParams;
  const requested = param(sp, "monat");
  const now = today();
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(requested) ? requested : now.slice(0, 7);
  const weeks = monthWeeks(month);
  const days = new Map(dayViews(`${month}-01`, weeks.flat().length).map((d) => [d.date, d]));
  const title = new Intl.DateTimeFormat(locale(lang), { month: "long", year: "numeric", timeZone: "UTC" }).format(noon(`${month}-01`));
  return (
    <>
      <h1>{title}</h1>
      <div className={styles.pager}>
        <Link href={`/admin/monat?monat=${addMonth(month, -1)}`} prefetch={false}>{x("‹ Vorheriger Monat")}</Link>
        <Link href={`/admin/monat?monat=${addMonth(month, 1)}`} prefetch={false}>{x("Nächster Monat ›")}</Link>
      </div>
      {month === now.slice(0, 7) && (
        <Link className={styles.secondary} href={`#d-${now}`} prefetch={false}>{x("Zu heute springen")}</Link>
      )}
      {weeks.map((week) => (
        <section key={week[0]} className={styles.weekBlock}>
          <h2>
            {dayShort(noon(week[0]), lang)} – {dayShort(noon(week.at(-1)!), lang)}
          </h2>
          <div className={styles.dayList}>
            {week.map((date) => (
              <DayRow key={date} day={days.get(date)!} today={now} lang={lang} compact />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
