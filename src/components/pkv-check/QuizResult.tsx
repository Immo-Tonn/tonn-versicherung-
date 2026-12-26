"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ABSCHLUSS, GESUNDHEIT, TERMIN } from "@/lib/pkv-check/config";
import type { ErgebnisAnzeige } from "@/lib/pkv-check/logic";
import styles from "./PkvCheck.module.css";

type Props = {
  e: ErgebnisAnzeige;
  onZurueck: () => void;
  onNeu: () => void;
  onTermin: () => void;
};

const Arrow = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 12h15M13 6l6 6-6 6" />
  </svg>
);

/** Ergebnis: Situation, wichtige Punkte mit Begründung, offene Fragen, Vor- und Nachteile, Termin. Keine Punkte, keine Prozente, keine Versicherer. */
export default function QuizResult({ e, onZurueck, onNeu, onTermin }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus();
  }, []);

  return (
    <div className={styles.result}>
      {/* Drucken: Kopfzeile, Fußzeile und schwebende Schaltflächen der Website weglassen */}
      <style href="pkv-check-print" precedence="default">{`@media print{body>header,body header,body footer,[class*="CallFab"],[class*="BackToTop"]{display:none!important}}`}</style>
      <p className={styles.kicker}>Ihr Ergebnis</p>
      <h1 ref={heading} tabIndex={-1} className={styles.rTitle}>
        {e.titel}
      </h1>
      <p className={styles.rIntro}>{e.einleitung}</p>

      {e.warnungen.map((w) => (
        <div key={w.id} className={styles.warn} role="note">
          <h2 className={styles.warnTitle}>{w.titel}</h2>
          <p>{w.text}</p>
        </div>
      ))}

      <section className={styles.rSection} aria-labelledby="pkv-wichtig">
        <h2 id="pkv-wichtig" className={styles.rH2}>
          Das ist in Ihrer Situation wichtig
        </h2>
        <ol className={styles.points}>
          {e.punkte.map((p) => (
            <li key={p.titel} className={styles.point}>
              <h3 className={styles.pointTitle}>{p.titel}</h3>
              <p>{p.text}</p>
              <p className={styles.why}>
                <span>Angezeigt, weil:</span> {p.weil}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.rSection} aria-labelledby="pkv-fragen">
        <h2 id="pkv-fragen" className={styles.rH2}>
          Diese Fragen sollten Sie klären
        </h2>
        <ul className={styles.questions}>
          {e.fragen.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ul>
      </section>

      {(e.dafuer.length > 0 || e.dagegen.length > 0) && (
        <section className={styles.rSection} aria-labelledby="pkv-abwaegen">
          <h2 id="pkv-abwaegen" className={styles.rH2}>
            Vorteile und Risiken
          </h2>
          <div className={styles.proCon}>
            <div>
              <h3 className={styles.pcTitle}>Das kann dafür sprechen</h3>
              <ul>
                {e.dafuer.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className={styles.pcTitle}>Das sollten Sie bedenken</h3>
              <ul>
                {e.dagegen.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      <div className={styles.health}>
        <h2 className={styles.healthTitle}>{GESUNDHEIT.titel}</h2>
        <p>{GESUNDHEIT.text}</p>
        <Link href={GESUNDHEIT.link.href} className={styles.textLink}>
          {GESUNDHEIT.link.text}
          <Arrow />
        </Link>
      </div>

      <div className={styles.cta}>
        {e.terminHervorheben ? (
          <Link href={TERMIN.href} className={styles.ctaBtn} onClick={onTermin}>
            {TERMIN.text}
            <Arrow />
          </Link>
        ) : (
          <p className={styles.ctaQuiet}>
            {TERMIN.leise}{" "}
            <Link href={TERMIN.href} className={styles.inlineLink} onClick={onTermin}>
              Termin vereinbaren
            </Link>
          </p>
        )}
        <Link href={e.link.href} className={styles.textLink}>
          {e.link.text}
          <Arrow />
        </Link>
      </div>

      <div className={styles.actions}>
        <button type="button" className={styles.ghost} onClick={onZurueck}>
          Zurück zur letzten Frage
        </button>
        <button type="button" className={styles.ghost} onClick={() => window.print()}>
          Ergebnis drucken
        </button>
        <button type="button" className={styles.ghost} onClick={onNeu}>
          Neu starten
        </button>
      </div>

      <p className={styles.disclaimer}>{ABSCHLUSS}</p>
    </div>
  );
}
