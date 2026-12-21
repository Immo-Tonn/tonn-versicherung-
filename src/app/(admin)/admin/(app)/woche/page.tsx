import type { Metadata } from "next";
import Link from "next/link";
import styles from "@/components/admin/admin.module.css";
import DayRow from "@/components/admin/DayRow";
import { dayShort, noon } from "@/components/admin/format";
import Message, { param, type SearchParams } from "@/components/admin/Message";
import Sheet from "@/components/admin/Sheet";
import SlotForms from "@/components/admin/SlotForms";
import { tr } from "@/lib/admin/lang";
import { getLang } from "@/lib/admin/lang-server";
import { requireUser } from "@/lib/admin/session";
import { addDays, isDate } from "@/lib/termin/slots";
import { dayViews, mondayOf, nextQuarter, today } from "@/lib/termin/week";

export const metadata: Metadata = { title: "Woche" };

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const lang = await getLang();
  const x = (s: string) => tr(lang, s);
  const sp = await searchParams;
  const w = param(sp, "w");
  const now = today();
  const monday = mondayOf(isDate(w) ? w : now);
  const back = `/admin/woche?w=${monday}`;
  const next = nextQuarter();
  return (
    <>
      <Message code={param(sp, "m")} />
      <h1>{x("Woche")}</h1>
      <p className={styles.sub}>
        {dayShort(noon(monday), lang)} – {dayShort(noon(addDays(monday, 6)), lang)}
      </p>
      <div className={styles.pager}>
        <Link href={`/admin/woche?w=${addDays(monday, -7)}`} prefetch={false}>{x("‹ Vorherige Woche")}</Link>
        <Link href={`/admin/woche?w=${addDays(monday, 7)}`} prefetch={false}>{x("Nächste Woche ›")}</Link>
      </div>
      {monday !== mondayOf(now) && (
        <Link className={styles.secondary} href="/admin/woche" prefetch={false}>{x("Zur aktuellen Woche")}</Link>
      )}
      <Sheet lang={lang} title={x("Zeit sperren")} trigger={x("Zeit sperren")} className={styles.primary}>
        <SlotForms date={next.date} time={next.time} back={back} entry={false} lang={lang} />
      </Sheet>
      <div className={styles.dayList}>
        {dayViews(monday, 7).map((d) => (
          <DayRow key={d.date} day={d} today={now} lang={lang} />
        ))}
      </div>
    </>
  );
}
