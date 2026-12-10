"use client";

import { terminContent, terminDe } from "@/i18n/content";
import type { L } from "@/lib/termin/labels";
import BookingForm from "./BookingForm";
import styles from "./Termin.module.css";

/** Inhalt des Terminfensters (wird erst beim ersten Öffnen nachgeladen): Titel, kurzer Hinweis und das Buchungsformular. */
export default function BookingModalContent({ locale, titleId, onDone }: { locale: L; titleId: string; onDone: () => void }) {
  const t = (locale === "de" ? terminDe : terminContent[locale]).form;
  return (
    <>
      <h2 id={titleId} className={styles.modalTitle}>
        {t.title}
      </h2>
      <p className={styles.modalLead}>{t.lead}</p>
      <BookingForm locale={locale} t={t} onDone={onDone} />
    </>
  );
}
