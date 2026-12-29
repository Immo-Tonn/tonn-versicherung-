import Link from "next/link";
import Icon from "@/components/ui/Icon/Icon";
import type { Locale } from "@/i18n/config";
import { replyNote, shortCallLabel } from "@/i18n/content/anfragen";
import styles from "./CtaExtras.module.css";

/**
 * Zusatz neben einer Hauptschaltfläche: Textlink zum Kurzgespräch (/termin, dort ist „Kurzgespräch“ vorausgewählt; öffnet das Buchungsfenster)
 * und/oder die Antwortzeit auf Nachrichten. Farbe erbt vom Umfeld (hell oder dunkel).
 */
export default function CtaExtras({ locale, link = true, reply = true, onDark = false, className }: { locale: Locale; link?: boolean; reply?: boolean; onDark?: boolean; className?: string }) {
  const termin = locale === "de" ? "/termin" : `/${locale}/termin`;
  return (
    <div className={[styles.box, onDark ? styles.dark : "", className ?? ""].filter(Boolean).join(" ")}>
      {link && (
        <Link href={termin} className={styles.link}>
          {shortCallLabel[locale]}
          <Icon name="arrow" size={16} />
        </Link>
      )}
      {reply && <p className={styles.note}>{replyNote[locale]}</p>}
    </div>
  );
}
