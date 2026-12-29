"use client";

import { useEffect, useRef } from "react";
import type { Frage } from "@/lib/pkv-check/config";
import styles from "./PkvCheck.module.css";

type Props = {
  frage: Frage;
  wert: string | undefined;
  onWahl: (wert: string) => void;
  onWeiter: () => void;
  onZurueck: () => void;
  /** Fokus beim Erscheinen auf die Überschrift setzen (nicht beim ersten Laden der Seite) */
  fokus: boolean;
};

/** Eine Frage: echte Radio-Felder in großen Karten, „Weiter“ und „Zurück“. */
export default function QuizQuestion({ frage, wert, onWahl, onWeiter, onZurueck, fokus }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  const hintId = `pkv-${frage.id}-hint`;

  useEffect(() => {
    if (fokus) heading.current?.focus();
  }, [frage.id, fokus]);

  return (
    <form
      className={styles.question}
      onSubmit={(e) => {
        e.preventDefault();
        if (wert) onWeiter();
      }}
    >
      <fieldset className={styles.fieldset} aria-describedby={frage.hinweis ? hintId : undefined}>
        <legend className={styles.legend}>
          <h1 ref={heading} tabIndex={-1} className={styles.qTitle}>
            {frage.titel}
          </h1>
        </legend>
        {frage.hinweis && (
          <p id={hintId} className={styles.qHint}>
            {frage.hinweis}
          </p>
        )}
        <div className={styles.options}>
          {frage.optionen.map((o) => {
            const id = `pkv-${frage.id}-${o.id}`;
            return (
              <label key={o.id} htmlFor={id} className={styles.option}>
                <input
                  id={id}
                  type="radio"
                  name={`pkv-${frage.id}`}
                  value={o.id}
                  checked={wert === o.id}
                  onChange={() => onWahl(o.id)}
                  className={styles.radio}
                />
                <span className={styles.optionText}>
                  <span className={styles.optionLabel}>{o.label}</span>
                  {o.hinweis && <span className={styles.optionHint}>{o.hinweis}</span>}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <div className={styles.nav}>
        <button type="button" className={styles.back} onClick={onZurueck}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 12H5M11 6l-6 6 6 6" />
          </svg>
          Zurück
        </button>
        <button type="submit" className={styles.next} disabled={!wert} aria-disabled={!wert}>
          Weiter
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 12h15M13 6l6 6-6 6" />
          </svg>
        </button>
      </div>
      {!wert && <p className={styles.navHint}>Bitte wählen Sie eine Antwort.</p>}
    </form>
  );
}
