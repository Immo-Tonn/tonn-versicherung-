import type { Metadata } from "next";
import Link from "next/link";
import { BlockDetails, blockLabel, blockRange, nameOf, statusClass, TerminDetails } from "@/components/admin/Actions";
import styles from "@/components/admin/admin.module.css";
import { dayLong, noon, time } from "@/components/admin/format";
import Message, { param, type SearchParams } from "@/components/admin/Message";
import Sheet from "@/components/admin/Sheet";
import SlotForms from "@/components/admin/SlotForms";
import { tr } from "@/lib/admin/lang";
import { getLang } from "@/lib/admin/lang-server";
import { requireUser } from "@/lib/admin/session";
import { TIME_ZONE } from "@/lib/termin/config";
import { typeName } from "@/lib/termin/labels";
import { addDays, isDate, utcToZoned } from "@/lib/termin/slots";
import { dayHours, mondayOf, nextQuarter, today, type Part } from "@/lib/termin/week";

export const metadata: Metadata = { title: "Tag" };

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const lang = await getLang();
  const x = (s: string) => tr(lang, s);
  const sp = await searchParams;
  const requested = param(sp, "d");
  const now = today();
  const date = isDate(requested) ? requested : now;
  const whole = param(sp, "ganz") === "1";
  const back = `/admin/tag?d=${date}${whole ? "&ganz=1" : ""}`;
  const { view, hours } = dayHours(date, undefined, whole);
  const next = nextQuarter();
  const clock = (ms: number) => utcToZoned(ms, TIME_ZONE).time;

  const render = (p: Part) => {
    const range = `${time(p.from)}–${time(p.to) === "00:00" ? "24:00" : time(p.to)}`;
    if (p.kind === "termin") {
      const t = p.termin;
      return (
        <Sheet key={`t${t.id}${p.from}`} lang={lang} title={x("Termin")} className={`${styles.part} ${statusClass(t.status)}`} trigger={p.first ? <><strong>{time(t.start_utc)}–{time(t.end_utc)}</strong> {nameOf(t, lang)} <span>{typeName(t.type, lang)}</span></> : <span>{nameOf(t, lang)} ({lang === "ru" ? "до" : "bis"} {time(t.end_utc)})</span>}>
          <TerminDetails t={t} back={back} lang={lang} />
        </Sheet>
      );
    }
    if (p.kind === "block") {
      const b = p.block;
      return (
        <Sheet key={`b${b.id}${p.from}`} lang={lang} title={x("Sperre")} className={`${styles.part} ${styles.blockItem}`} trigger={p.first ? <><strong>{blockRange(b, lang)}</strong> {blockLabel(b, lang)} <span>{b.note}</span></> : <span>{blockLabel(b, lang)}</span>}>
          <BlockDetails b={b} back={back} lang={lang} />
        </Sheet>
      );
    }
    const label = p.kind === "pause" ? `${range} ${x("Mittagspause")}` : range;
    // Vergangene Zeiten lassen sich nicht mehr belegen
    // Ende um Mitternacht zählt als 24:00; liegt das nächste Viertel schon morgen, ist heute vorbei
    const end = clock(p.to) === "00:00" ? "24:00" : clock(p.to);
    if (date < now || (date === now && (next.date !== date || end <= next.time))) return <span key={p.from} className={styles.gone}>{label}</span>;
    return (
      <Sheet key={p.from} lang={lang} title={lang === "ru" ? `${time(p.from)}` : `${time(p.from)} Uhr`} className={`${styles.gap} ${p.kind === "pause" ? styles.pause : ""}`} label={`${label}${x(": sperren oder Termin eintragen")}`} trigger={<><span>{label}</span><b aria-hidden="true">+</b></>}>
        <SlotForms date={date} time={clock(p.from)} back={back} lang={lang} />
      </Sheet>
    );
  };

  return (
    <>
      <Message code={param(sp, "m")} />
      <h1>{dayLong(noon(date), lang)}</h1>
      <div className={styles.pager}>
        <Link href={`/admin/tag?d=${addDays(date, -1)}`} prefetch={false}>{x("‹ Vorheriger Tag")}</Link>
        <Link href={`/admin/tag?d=${addDays(date, 1)}`} prefetch={false}>{x("Nächster Tag ›")}</Link>
      </div>
      <div className={styles.pager}>
        <Link href={`/admin/woche?w=${mondayOf(date)}`} prefetch={false}>{x("Zur Woche")}</Link>
        <Link href={`/admin/tag?d=${date}${whole ? "" : "&ganz=1"}`} prefetch={false}>{whole ? x("9–20 Uhr") : x("Ganzer Tag")}</Link>
      </div>
      {date >= now && (
        <Sheet lang={lang} title={x("Zeit sperren")} trigger={x("Zeit sperren")} className={styles.primary}>
          <SlotForms date={date} time={date === now && next.date === now ? next.time : "09:00"} back={back} entry={false} lang={lang} />
        </Sheet>
      )}
      {view.closed && <p className={styles.empty}>{x("Feiertag oder geschlossen: Die Website bietet an diesem Tag nichts an.")}</p>}
      <div className={styles.hours}>
        {hours.map((h) => (
          <div key={h.label} className={styles.hour}>
            <span className={styles.hourLabel}>{h.label}</span>
            <div className={styles.hourBody}>{h.parts.map(render)}</div>
          </div>
        ))}
      </div>
    </>
  );
}
