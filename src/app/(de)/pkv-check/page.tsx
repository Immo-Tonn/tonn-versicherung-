import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import QuizEngine from "@/components/pkv-check/QuizEngine";
import styles from "@/components/pkv-check/PkvCheck.module.css";
import Container from "@/components/ui/Container/Container";
import SectionLabel from "@/components/ui/SectionLabel/SectionLabel";
import { START } from "@/lib/pkv-check/config";
import { getGoogleReviews } from "@/lib/google-reviews";
import { reviewSourceLine } from "@/lib/review-count";

/**
 * PKV-Check (Entwurf): noindex, nicht im Menü, nicht in Sitemap und llms.txt, nur Deutsch – bis Andreas Tonn die Texte freigibt.
 * Inhalte: src/lib/pkv-check/config.ts, Zahlen: src/lib/pkv-check/rechengroessen.ts.
 */
export const metadata: Metadata = {
  title: { absolute: "PKV-Check: Was ist in Ihrer Situation wichtig? | TONN" },
  description: "In etwa zwei Minuten sehen, welche Punkte und Fragen vor einer Entscheidung über die private Krankenversicherung wichtig sind.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/pkv-check" },
};

export default async function Page() {
  const google = await getGoogleReviews();
  const rating = google ? google.rating.toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : null;
  const source = reviewSourceLine(google?.count, "de");

  const intro = (
    <>
      <SectionLabel>PKV-Check</SectionLabel>
      <h1 className={styles.title}>{START.titel}</h1>
      <p className={styles.lead}>{START.text}</p>
    </>
  );

  const aside = (
    <aside className={styles.person} aria-label="Ihr Ansprechpartner">
      <div className={styles.personPhoto}>
        <Image src="/images/home/andreas-tonn.webp" alt="Andreas Tonn" fill sizes="(min-width: 1024px) 380px, (min-width: 768px) 40vw, 100vw" className={styles.personImg} />
      </div>
      <p className={styles.personName}>Andreas Tonn</p>
      <p className={styles.personRole}>
        Versicherungsvertreter (Mehrfachagent) nach § 34d GewO ·{" "}
        <Link href="/erstinformation" className={styles.inlineLink}>
          Erstinformation
        </Link>
      </p>
      {rating && google && (
        <p className={styles.personRating}>
          <span aria-hidden="true" className={styles.stars}>
            {"★".repeat(Math.max(0, Math.min(5, Math.round(google.rating))))}
          </span>{" "}
          <span className="sr-only">{rating} von 5 Sternen</span>
          <span aria-hidden="true">{rating}</span> {source}
        </p>
      )}
    </aside>
  );

  return (
    <section className={styles.page}>
      <Container>
        <QuizEngine intro={intro} aside={aside} />
      </Container>
    </section>
  );
}
