import type { Metadata } from "next";
import Container from "@/components/ui/Container/Container";
import { MEETING_TYPES, TERMIN_CONFIG } from "@/lib/termin/config";
import { typeLabels } from "@/lib/termin/labels";
import { whenText } from "@/lib/termin/mails";
import { getTermin } from "@/lib/termin/store";
import { verifyToken } from "@/lib/termin/token";
import styles from "@/components/termin/Termin.module.css";

/** Entscheidungsseite für Andreas Tonn (Link aus der E-Mail). Nie indexiert, nie im Cache, ohne Referrer. */
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { absolute: "Terminanfrage bearbeiten | TONN" },
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

const RESULT: Record<string, { title: string; text: string }> = {
  bestaetigt: { title: "Termin bestätigt", text: "Der Kunde erhält eine Bestätigung mit Kalenderdatei per E-Mail." },
  abgelehnt: { title: "Anfrage abgelehnt", text: "Der Kunde erhält eine E-Mail mit der Bitte, einen anderen Zeitpunkt zu wählen. Der Zeitraum ist wieder buchbar." },
  alternativ: { title: "Vorschlag gesendet", text: "Der Kunde erhält Ihren Vorschlag per E-Mail. Der angefragte Zeitraum ist wieder buchbar." },
  already_decided: { title: "Bereits bearbeitet", text: "Diese Anfrage wurde schon bestätigt, abgelehnt oder beantwortet." },
  expired_request: { title: "Anfrage verfallen", text: `Die Anfrage war länger als ${TERMIN_CONFIG.pendingHours} Stunden offen und ist verfallen. Der Zeitraum wird wieder angeboten.` },
  expired_link: { title: "Link abgelaufen", text: "Dieser Link ist nicht mehr gültig." },
  invalid_link: { title: "Link ungültig", text: "Dieser Link ist nicht gültig." },
  note_required: { title: "Vorschlag fehlt", text: "Bitte öffnen Sie den Link erneut und tragen Sie einen Vorschlag ein." },
  send_failed: { title: "Gespeichert, E-Mail nicht gesendet", text: "Die Entscheidung ist gespeichert, die E-Mail an den Kunden konnte aber nicht gesendet werden. Bitte melden Sie sich direkt beim Kunden." },
  rate: { title: "Zu viele Versuche", text: "Bitte versuchen Sie es in einigen Minuten erneut." },
};

const ACTION: Record<string, { title: string; button: string; text: string }> = {
  bestaetigen: { title: "Termin bestätigen", button: "Termin bestätigen", text: "Der Kunde erhält eine Bestätigung mit Kalenderdatei." },
  ablehnen: { title: "Anfrage ablehnen", button: "Anfrage ablehnen", text: "Der Kunde wird gebeten, einen anderen Zeitpunkt zu wählen." },
  vorschlag: { title: "Anderen Zeitpunkt vorschlagen", button: "Vorschlag senden", text: "Der Kunde erhält Ihren Vorschlag per E-Mail. Der angefragte Zeitraum wird wieder buchbar." },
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
    if (!v.ok || !t) {
      const r = RESULT[v.ok ? "invalid_link" : v.reason === "expired" ? "expired_link" : "invalid_link"];
      body = (
        <>
          <h1>{r.title}</h1>
          <p>{r.text}</p>
        </>
      );
    } else if (t.status !== "angefragt") {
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
            {v.action === "vorschlag" && (
              <label>
                Ihr Vorschlag (Datum, Uhrzeit, Hinweis) *
                <textarea name="note" rows={4} maxLength={1000} required />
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
