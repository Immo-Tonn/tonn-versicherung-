"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import danke from "@/app/(de)/kontakt/danke/Danke.module.css";
import { terminContent, terminDe } from "@/i18n/content";
import { holdLabel } from "@/lib/termin/hold";
import type { L } from "@/lib/termin/labels";
import styles from "./Termin.module.css";

/**
 * Hinweis nach dem Absenden: „Bitte bestätigen Sie Ihren Termin in der E-Mail“. Ersetzt das Formular an Ort und Stelle (im Fenster und auf /termin),
 * ohne Seitenwechsel: So sieht der Kunde den Hinweis in jedem Browser, auch in Safari auf dem iPhone.
 * Die E-Mail-Adresse wird nur angezeigt (Tippfehler fallen auf), nirgends gespeichert oder übertragen.
 */
export default function BookingDone({ locale, email, holdMinutes, onClose }: { locale: L; email: string; holdMinutes: number; onClose?: () => void }) {
  const t = (locale === "de" ? terminDe : terminContent[locale]).danke;
  const box = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true }); // Vorleseprogramme lesen den Hinweis vor, die Tastatur auf dem Telefon schließt sich
    const dialog = box.current?.closest("dialog");
    if (dialog) dialog.scrollTop = 0;
    else box.current?.scrollIntoView({ block: "start" });
  }, []);

  return (
    <div ref={box} className={styles.done} data-booking-done="">
      <svg className={danke.check} viewBox="0 0 80 80" aria-hidden="true" focusable="false">
        <circle className={danke.glow} cx="40" cy="40" r="38" />
        <circle className={danke.circle} cx="40" cy="40" r="34" pathLength="1" />
        <path className={danke.tick} d="M25.500 41.500 L35.500 51 L55 30" pathLength="1" />
      </svg>
      <p className={styles.doneEyebrow}>{t.eyebrow}</p>
      <h2 ref={heading} tabIndex={-1} className={styles.doneTitle}>
        {t.heading}
      </h2>
      <p className={styles.doneLead}>{t.lead.replace("{n}", holdLabel(holdMinutes, locale))}</p>
      <p className={styles.doneMail}>
        {t.sentTo} <strong>{email}</strong>
      </p>
      <p className={styles.doneNote}>{t.next}</p>
      {onClose ? (
        <button type="button" className={styles.doneBtn} onClick={onClose}>
          {t.close}
        </button>
      ) : (
        <Link className={styles.doneBtn} href={locale === "de" ? "/" : `/${locale}`}>
          {t.home}
        </Link>
      )}
    </div>
  );
}
