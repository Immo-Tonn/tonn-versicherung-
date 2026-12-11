import type { Metadata } from "next";
import Link from "next/link";
import Container from "@/components/ui/Container/Container";
import AutoConfirm from "@/components/termin/AutoConfirm";
import styles from "@/components/termin/Termin.module.css";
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

  return (
    <section className={styles.actionPage} lang={l}>
      <Container>
        <div className={styles.actionBox}>
          <h1>{view.title}</h1>
          <p>{view.text}</p>
          {state === "pending" && <AutoConfirm token={token} label={c.button} />}
          {["expired", "taken", "inactive", "invalid"].includes(state) && (
            <p>
              <Link className={styles.actionBtn} href={bookingPath}>
                {c.again}
              </Link>
            </p>
          )}
        </div>
      </Container>
    </section>
  );
}
