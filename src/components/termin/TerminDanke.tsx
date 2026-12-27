import Link from "next/link";
import { connection } from "next/server";
import styles from "@/app/(de)/kontakt/danke/Danke.module.css";
import CallText from "@/components/kontakt-i18n/CallText";
import Icon from "@/components/ui/Icon/Icon";
import { terminContent, terminDe } from "@/i18n/content";
import type { Locale } from "@/i18n/config";
import { holdLabel } from "@/lib/termin/hold";
import { shownHoldMinutes } from "@/lib/termin/service";

/** „Danke“-Seite nach der Terminanfrage (immer noindex; keine Personendaten, keine Angaben aus der Anfrage). */
export default async function TerminDanke({ locale }: { locale: Locale }) {
  await connection(); // Frist kommt aus den Einstellungen: nicht beim Build festschreiben
  const t = (locale === "de" ? terminDe : terminContent[locale]).danke;
  const hold = holdLabel(shownHoldMinutes(), locale);
  const home = locale === "de" ? "/" : `/${locale}`;
  const call = locale === "de" ? "Sie möchten direkt mit uns sprechen? [Jetzt anrufen]." : locale === "en" ? "Would you like to speak to us directly? [Call now]." : "Хотите поговорить с нами сразу? [Позвонить].";
  return (
    <section className={styles.page} aria-labelledby="danke-title">
      <div className={styles.inner}>
        <svg className={styles.check} viewBox="0 0 80 80" aria-hidden="true" focusable="false">
          <circle className={styles.glow} cx="40" cy="40" r="38" />
          <circle className={styles.circle} cx="40" cy="40" r="34" pathLength="1" />
          <path className={styles.tick} d="M25.500 41.500 L35.500 51 L55 30" pathLength="1" />
        </svg>
        <div className={styles.text}>
          <p className={styles.eyebrow}>{t.eyebrow}</p>
          <h1 id="danke-title" className={styles.title}>
            {t.heading}
          </h1>
          <p className={styles.lead}>{t.lead.replace("{n}", hold)}</p>
          <p className={styles.note}>{t.next}</p>
          <p className={styles.note}>
            <CallText text={call} linkClassName={styles.callLink} />
          </p>
          <p className={styles.note}>
            <Link href={locale === "de" ? "/kontakt" : `/${locale}/kontakt`} className={styles.callLink}>
              {locale === "de" ? "Zur Kontaktseite" : locale === "ru" ? "К странице контактов" : "To the contact page"}
            </Link>
          </p>
          <Link href={home} className={styles.link}>
            {t.home}
            <Icon name="arrow" size={20} strokeWidth={1.6} />
          </Link>
        </div>
      </div>
    </section>
  );
}
