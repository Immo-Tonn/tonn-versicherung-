import type { Metadata } from "next";
import Container from "@/components/ui/Container/Container";
import { MEETING_TYPES } from "@/lib/termin/config";
import { typeLabels } from "@/lib/termin/labels";
import { whenText } from "@/lib/termin/mails";
import { getTermin } from "@/lib/termin/store";
import { verifyToken } from "@/lib/termin/token";
import styles from "@/components/termin/Termin.module.css";

/** Absagen/Verschieben durch Andreas Tonn (Link aus der E-Mail). Nie indexiert, nie im Cache, ohne Referrer. */
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { absolute: "Termin bearbeiten | TONN" },
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

const RESULT: Record<string, { title: string; text: string }> = {
  abgesagt: { title: "Termin abgesagt", text: "Der Kunde erhält eine E-Mail mit Entschuldigung und der Bitte, eine andere Zeit zu wählen. Der Zeitraum ist wieder buchbar." },
  verschoben: { title: "Bitte um neue Zeit gesendet", text: "Der Kunde erhält eine E-Mail mit der Bitte, eine andere Zeit zu wählen. Der bisherige Zeitraum ist wieder buchbar." },
  already_decided: { title: "Bereits bearbeitet", text: "Dieser Termin wurde schon abgesagt oder zum Verschieben geändert." },
  expired_link: { title: "Link abgelaufen", text: "Dieser Link ist nicht mehr gültig, der Termin liegt in der Vergangenheit." },
  invalid_link: { title: "Link ungültig", text: "Dieser Link ist nicht gültig." },
  send_failed: { title: "Gespeichert, E-Mail nicht gesendet", text: "Die Änderung ist gespeichert, die E-Mail an den Kunden konnte aber nicht gesendet werden. Bitte melden Sie sich direkt beim Kunden." },
  rate: { title: "Zu viele Versuche", text: "Bitte versuchen Sie es in einigen Minuten erneut." },
};

const ACTION: Record<string, { title: string; button: string; text: string }> = {
  absagen: { title: "Termin absagen", button: "Termin absagen", text: "Der Kunde erhält eine E-Mail mit Entschuldigung und dem Link zur Terminauswahl." },
  verschieben: { title: "Termin verschieben", button: "Kunden um neue Zeit bitten", text: "Der Kunde wird per E-Mail gebeten, eine andere Zeit zu wählen. Der bisherige Zeitraum wird wieder buchbar." },
};

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const ergebnis = one(sp.ergebnis);
  const token = one(sp.t);

  let body: React.ReactNode;
  if (ergebnis) {
    const r = RESULT[ergebnis] ?? RESULT.invalid_link;
    body = (
      <>
        <h1>{r.title}</h1>
        <p>{r.text}</p>
      </>
    );
  } else {
    const v = verifyToken(token);
    const t = v.ok ? getTermin(v.id) : null;
    if (!v.ok || !t || v.action === "kunde") {
      const r = RESULT[v.ok ? "invalid_link" : v.reason === "expired" ? "expired_link" : "invalid_link"];
      body = (
        <>
          <h1>{r.title}</h1>
          <p>{r.text}</p>
        </>
      );
    } else if (t.status !== "bestaetigt") {
      body = (
        <>
          <h1>{RESULT.already_decided.title}</h1>
          <p>{RESULT.already_decided.text}</p>
        </>
      );
    } else {
      const a = ACTION[v.action];
      const rows: [string, string][] = [
        ["Termin", `${whenText(t.start_utc, "de")} (${MEETING_TYPES[t.type].minutes} Minuten)`],
        ["Art", typeLabels.de[t.type]],
        ["Name", t.name],
        ["Telefon", t.phone],
        ["E-Mail", t.email],
        ["Kommentar", t.comment || "–"],
      ];
      body = (
        <>
          <h1>{a.title}</h1>
          <dl className={styles.facts}>
            {rows.map(([k, val]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{val}</dd>
              </div>
            ))}
          </dl>
          <p>{a.text}</p>
          <form method="post" action="/api/termin/entscheidung" className={styles.actionForm}>
            <input type="hidden" name="t" value={token} />
            {v.action === "verschieben" && (
              <label>
                Hinweis an den Kunden (optional)
                <textarea name="note" rows={4} maxLength={1000} />
              </label>
            )}
            <button type="submit" className={styles.actionBtn}>
              {a.button}
            </button>
          </form>
        </>
      );
    }
  }
  return (
    <section className={styles.actionPage}>
      <Container>
        <div className={styles.actionBox}>{body}</div>
      </Container>
    </section>
  );
}
