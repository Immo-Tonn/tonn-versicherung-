import Link from "next/link";
import Icon from "@/components/ui/Icon/Icon";
import type { Locale } from "@/i18n/config";
import { articleQuestion, shortCallLabel } from "@/i18n/content/anfragen";
import styles from "./ShortCallBlock.module.css";

/** Stelle im Artikeltext für den Block: vor der zweiten Zwischenüberschrift, also nach dem ersten inhaltlichen Abschnitt (-1 = keine). */
export function shortCallIndex(blocks: { t: string }[]): number {
  let seen = 0;
  for (let i = 0; i < blocks.length; i++) {
    if (blocks[i].t === "h2" && ++seen === 2) return i;
  }
  return -1;
}

/** Kompakter Hinweis mitten im Artikel: eine Frage zum Thema und der Link zum Kurzgespräch (/termin). Ohne Frage für den Artikel: nichts. */
export default function ShortCallBlock({ slug, locale }: { slug: string; locale: Locale }) {
  const question = articleQuestion(slug, locale);
  if (!question) return null;
  const termin = locale === "de" ? "/termin" : `/${locale}/termin`;
  return (
    <aside className={styles.box}>
      <p className={styles.q}>{question}</p>
      <Link href={termin} className={styles.link}>
        {shortCallLabel[locale]}
        <Icon name="arrow" size={16} />
      </Link>
    </aside>
  );
}
