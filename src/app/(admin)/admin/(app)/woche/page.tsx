import type { Metadata } from "next";
import Link from "next/link";
import styles from "@/components/admin/admin.module.css";
import DayRow from "@/components/admin/DayRow";
import { dayShort, noon } from "@/components/admin/format";
import Message, { param, type SearchParams } from "@/components/admin/Message";
import Sheet from "@/components/admin/Sheet";
import SlotForms from "@/components/admin/SlotForms";
import { requireUser } from "@/lib/admin/session";
import { addDays, isDate } from "@/lib/termin/slots";
import { dayViews, mondayOf, nextQuarter, today } from "@/lib/termin/week";

export const metadata: Metadata = { title: "Woche" };

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const sp = await searchParams;
  const w = param(sp, "w");
  const now = today();
  const monday = mondayOf(isDate(w) ? w : now);
  const back = `/admin/woche?w=${monday}`;
  const next = nextQuarter();
  return (
    <>
      <Message code={param(sp, "m")} />
      <h1>Woche</h1>
      <p className={styles.sub}>
        {dayShort(noon(monday))} – {dayShort(noon(addDays(monday, 6)))}
      </p>
      <div className={styles.pager}>
        <Link href={`/admin/woche?w=${addDays(monday, -7)}`} prefetch={false}>‹ Vorherige Woche</Link>
        <Link href={`/admin/woche?w=${addDays(monday, 7)}`} prefetch={false}>Nächste Woche ›</Link>
      </div>
      {monday !== mondayOf(now) && (
        <Link className={styles.secondary} href="/admin/woche" prefetch={false}>Zur aktuellen Woche</Link>
      )}
      <Sheet title="Zeit sperren" trigger="Zeit sperren" className={styles.primary}>
        <SlotForms date={next.date} time={next.time} back={back} entry={false} />
      </Sheet>
      <div className={styles.dayList}>
        {dayViews(monday, 7).map((d) => (
          <DayRow key={d.date} day={d} today={now} />
        ))}
      </div>
    </>
  );
}
