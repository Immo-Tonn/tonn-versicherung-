import Image from "next/image";
import type { Locale } from "@/i18n/config";
import { personRating, ROLE, STARS_ALT } from "./rating";
import styles from "./ContactPerson.module.css";

/**
 * Vertrauensblock neben den Formularen: Foto, Name, Rolle und Google-Bewertung (Quelle wie auf der Startseite; ohne Daten entfällt die Zeile).
 * `hideFrom768`: auf der Kontaktseite ersetzt ab 768 px die große Spalte links (ContactAside) diesen Block.
 */
export default async function ContactPerson({ locale, hideFrom768 = false }: { locale: Locale; hideFrom768?: boolean }) {
  const rating = await personRating(locale);
  return (
    <div className={[styles.box, hideFrom768 ? styles.hideFrom768 : ""].filter(Boolean).join(" ")}>
      <span className={styles.photo} aria-hidden="true">
        <Image src="/images/home/andreas-tonn.webp" alt="" width={209} height={150} sizes="64px" className={styles.img} />
      </span>
      <div className={styles.text}>
        <p className={styles.name}>Andreas Tonn</p>
        <p className={styles.role}>{ROLE[locale]}</p>
        {rating && (
          <p className={styles.rating}>
            <span className={styles.stars} role="img" aria-label={STARS_ALT[locale](rating.value)}>
              ★ {rating.value}
            </span>
            {rating.source && <span className={styles.source}>{rating.source}</span>}
          </p>
        )}
      </div>
    </div>
  );
}
