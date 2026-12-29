import { getImageProps } from "next/image";
import type { Locale } from "@/i18n/config";
import { personRating, ROLE, STARS_ALT } from "./rating";
import styles from "./ContactAside.module.css";

const PORTRAIT_ALT: Record<Locale, string> = {
  de: "Andreas Tonn, Versicherungsvertreter in Münster",
  en: "Andreas Tonn, insurance agent in Münster",
  ru: "Андреас Тонн, страховой представитель в Мюнстере",
};

/** 1×1 transparentes GIF: Platzhalter im <img>, damit auf schmalen Bildschirmen nichts geladen wird */
const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
const W = 1480;
const H = 1063;

/**
 * Linke Spalte im Abschnitt „Raum für Ihre Fragen“ (nur ab 768 px): ein Porträt, darunter Name, Rolle und Bewertung.
 * Das Bild kommt über <picture> mit media="(min-width: 768px)": darunter wird es nicht geladen (im <img> steht nur der leere Platzhalter),
 * ohne JavaScript und ohne Verzögerung. Der Platz ist über das Seitenverhältnis reserviert.
 */
export default async function ContactAside({ locale }: { locale: Locale }) {
  const rating = await personRating(locale);
  const { props } = getImageProps({ src: "/images/home/andreas-tonn.webp", alt: PORTRAIT_ALT[locale], width: W, height: H, sizes: "(min-width: 1024px) 28vw, 34vw" });
  return (
    <div className={styles.aside}>
      <div className={styles.portrait}>
        <picture>
          <source media="(min-width: 768px)" srcSet={props.srcSet} sizes={props.sizes} />
          <img src={BLANK} alt={PORTRAIT_ALT[locale]} width={W} height={H} loading="lazy" decoding="async" className={styles.img} />
        </picture>
      </div>
      <div className={styles.caption}>
        <p className={styles.name}>Andreas Tonn</p>
        <p className={styles.role}>{ROLE[locale]}</p>
        {rating && (
          <p className={styles.rating}>
            <span className={styles.stars} role="img" aria-label={STARS_ALT[locale](rating.value)}>
              ★ {rating.value}
            </span>
            {rating.source && <span>{rating.source}</span>}
          </p>
        )}
      </div>
    </div>
  );
}
