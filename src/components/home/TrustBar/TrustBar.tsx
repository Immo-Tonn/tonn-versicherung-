import { trustItems as defaultTrustItems } from "@/data/home";
import { getGoogleReviews } from "@/lib/google-reviews";
import { reviewSourceLine } from "@/lib/review-count";
import Container from "@/components/ui/Container/Container";
import Icon from "@/components/ui/Icon/Icon";
import styles from "./TrustBar.module.css";

/**
 * Gesamtbewertung aus derselben Quelle wie der Bewertungsbereich (Google Places API). Ohne echte Google-Daten wird keine Zahl
 * angezeigt, es bleibt nur der Text; es wird nichts erfunden.
 */
/** Eintrag der Vertrauensleiste. Optionale Schalter (nur für Seiten mit eigener Leiste): hideWithoutData = ohne echte Google-Daten ausblenden; fallback = nur dann statt dessen anzeigen. */
export type TrustItem = (typeof defaultTrustItems)[number] & { hideWithoutData?: boolean; fallback?: boolean };

export default async function TrustBar({ items: trustItems = defaultTrustItems }: { items?: TrustItem[] } = {}) {
  const google = await getGoogleReviews();
  const value = google ? google.rating.toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : null;
  const sourceLine = reviewSourceLine(google?.count, "de"); // Anzahl aus derselben Places-Antwort wie die Sterne
  const shown = (trustItems as TrustItem[]).filter((i) => (i.hideWithoutData && !value ? false : i.fallback ? !value : true));
  return (
    <div className={styles.bar}>
      <Container>
        <ul className={styles.list}>
          {shown.map((item, i) => (
            <li key={i} className={styles.item}>
              <Icon name={item.icon} size={44} strokeWidth={1.1} className={styles.icon} />
              <div>
                {item.isRating ? (
                  value && google ? (
                    <p className={styles.title}>
                      <span>{value}</span>
                      <span className={styles.stars} role="img" aria-label={`${value} von 5 Sternen`}>
                        {"★".repeat(Math.max(0, Math.min(5, Math.round(google.rating))))}
                      </span>
                    </p>
                  ) : null
                ) : (
                  <p className={styles.title}>{item.title}</p>
                )}
                <p className={styles.text}>
                  {item.lines.map((l) => (
                    <span key={l}>{l}</span>
                  ))}
                  {item.isRating && value && sourceLine && <span>{sourceLine}</span>}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </div>
  );
}
