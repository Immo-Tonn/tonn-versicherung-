import type { Metadata } from "next";
import Link from "next/link";
import Container from "@/components/ui/Container/Container";
import styles from "@/components/termin/Termin.module.css";
import { terminDe } from "@/i18n/content/termin.de";
import { terminEn } from "@/i18n/content/termin.en";
import { terminRu } from "@/i18n/content/termin.ru";
import { typeName } from "@/lib/termin/labels";
import { whenText } from "@/lib/termin/mails";
import { previewCancel } from "@/lib/termin/service";

/** Absage durch den Kunden (Link aus der E-Mail), Sprache der Buchung. Öffnen ändert nichts. Nie indexiert, nie im Cache, ohne Referrer. */
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { absolute: "Termin absagen | TONN" },
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

const CONTENT = { de: terminDe, en: terminEn, ru: terminRu };
const STATES = ["ok", "already", "started", "inactive", "invalid", "rate"] as const;

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const token = one(sp.t);
  const result = one(sp.ergebnis);
  const preview = result ? null : previewCancel(token);
  const l = preview?.locale ?? (["en", "ru"].includes(one(sp.l)) ? (one(sp.l) as "en" | "ru") : "de");
  const state = preview?.state ?? (STATES.find((s) => s === result) ?? "invalid");
  const c = CONTENT[l].cancel;
  const x = CONTENT[l].form;
  const view = c[state];
  const t = preview?.termin;

  return (
    <section className={styles.actionPage} lang={l}>
      <Container>
        <div className={styles.actionBox}>
          <h1>{view.title}</h1>
          <p>{view.text}</p>
          {t && (
            <>
              <dl className={styles.facts}>
                {[
                  [x.summary.when, whenText(t.start_utc, l)],
                  [x.summary.type, typeName(t.type, l)],
                  [x.summary.duration, x.minutes.replace("{n}", String(Math.round((t.end_utc - t.start_utc) / 60_000)))],
                  ...(t.name ? [[c.name, t.name]] : []),
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <form method="post" action="/api/termin/absagen" className={styles.actionForm}>
                <input type="hidden" name="t" value={token} />
                <button type="submit" className={styles.actionBtn}>
                  {c.button}
                </button>
              </form>
            </>
          )}
          {["ok", "already", "inactive"].includes(state) && (
            <p>
              <Link className={styles.actionBtn} href={l === "de" ? "/termin" : `/${l}/termin`}>
                {c.again}
              </Link>
            </p>
          )}
        </div>
      </Container>
    </section>
  );
}
