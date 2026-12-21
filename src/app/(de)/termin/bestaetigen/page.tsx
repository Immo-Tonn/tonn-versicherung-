import type { Metadata } from "next";
import Link from "next/link";
import Icon from "@/components/ui/Icon/Icon";
import AutoConfirm from "@/components/termin/AutoConfirm";
import styles from "@/app/(de)/kontakt/danke/Danke.module.css";
import { terminDe } from "@/i18n/content/termin.de";
import { terminEn } from "@/i18n/content/termin.en";
import { terminRu } from "@/i18n/content/termin.ru";
import { previewConfirm } from "@/lib/termin/service";

/** Bestätigungsseite für Kunden (Link aus der E-Mail), Sprache der Buchung. Nie indexiert, nie im Cache, ohne Referrer. */
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { absolute: "Termin bestätigen | TONN" },
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

const CONTENT = { de: terminDe, en: terminEn, ru: terminRu };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const token = one(sp.t);
  const result = one(sp.ergebnis);
  const preview = result ? null : previewConfirm(token);
  const l = preview?.locale ?? (["en", "ru"].includes(one(sp.l)) ? (one(sp.l) as "en" | "ru") : "de");
  const state = preview?.state ?? result;
  const c = CONTENT[l].confirm;
  const bookingPath = l === "de" ? "/termin" : `/${l}/termin`;
  // abgelaufen oder inzwischen anderweitig vergeben: dieselbe Seite mit der Bitte, neu zu wählen
  const view = state === "ok" ? c.ok : state === "already" ? c.already : state === "expired" || state === "taken" ? c.expired : state === "inactive" ? c.inactive : state === "rate" ? c.rate : state === "pending" ? c.pending : c.invalid;

  const success = state === "ok" || state === "already";
  const home = l === "de" ? "/" : `/${l}`;

  // Gleiche Gestaltung wie die „Danke“-Seiten: ruhige Fläche, gezeichneter Haken bei Erfolg, große Überschrift, ein klarer Weg weiter
  return (
    <section className={styles.page} lang={l} aria-labelledby="confirm-title">
      <div className={styles.inner}>
        {success && (
          <svg className={styles.check} viewBox="0 0 80 80" aria-hidden="true" focusable="false">
            <circle className={styles.glow} cx="40" cy="40" r="38" />
            <circle className={styles.circle} cx="40" cy="40" r="34" pathLength="1" />
            <path className={styles.tick} d="M25.500 41.500 L35.500 51 L55 30" pathLength="1" />
          </svg>
        )}
        <div className={styles.text}>
          <h1 id="confirm-title" className={styles.title}>
            {view.title}
          </h1>
          <p className={styles.lead}>{view.text}</p>
          {state === "pending" && <AutoConfirm token={token} label={c.button} />}
          {["expired", "taken", "inactive", "invalid"].includes(state) && (
            <Link className={styles.link} href={bookingPath}>
              {c.again}
              <Icon name="arrow" size={20} strokeWidth={1.6} />
            </Link>
          )}
          {success && (
            <Link className={styles.link} href={home}>
              {CONTENT[l].danke.home}
              <Icon name="arrow" size={20} strokeWidth={1.6} />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
