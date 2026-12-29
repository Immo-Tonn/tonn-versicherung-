"use client";

import { useMemo, useRef, useState } from "react";
import { trackEvent } from "@/components/consent/track";
import { START, type Antworten } from "@/lib/pkv-check/config";
import { antworten, ergebnis, geschaetzteAnzahl, pfad } from "@/lib/pkv-check/logic";
import QuizProgress from "./QuizProgress";
import QuizQuestion from "./QuizQuestion";
import QuizResult from "./QuizResult";
import styles from "./PkvCheck.module.css";

type Phase = "start" | "frage" | "ergebnis";

/**
 * Ablauf des PKV-Checks. Die Antworten liegen nur in diesem React-Zustand (Arbeitsspeicher der Seite):
 * keine URL, keine Cookies, kein localStorage, kein Server, keine Analyse-Parameter. Neu laden = alles weg.
 * Analyse (nur mit Einwilligung, über trackEvent): quiz_start, quiz_complete, quiz_cta – jeweils ohne Parameter.
 */
export default function QuizEngine({ intro, aside }: { intro: React.ReactNode; aside?: React.ReactNode }) {
  const [phase, setPhase] = useState<Phase>("start");
  const [a, setA] = useState<Antworten>({});
  const [index, setIndex] = useState(0);
  /** Auswahl auf der aktuellen Frage, bevor „Weiter“ gedrückt wird */
  const [entwurf, setEntwurf] = useState<string | undefined>(undefined);
  const top = useRef<HTMLDivElement>(null);

  const p = useMemo(() => pfad(a), [a]);
  const frage = p.fragen[index];
  const e = useMemo(() => (phase === "ergebnis" ? ergebnis(a) : null), [phase, a]);

  const nachOben = () => {
    const el = top.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  const zeige = (i: number, antw: Antworten) => {
    const f = pfad(antw).fragen[i];
    setIndex(i);
    setEntwurf(f ? antw[f.id] : undefined);
    setPhase("frage");
    nachOben();
  };

  const starten = () => {
    setA({});
    trackEvent("quiz_start");
    zeige(0, {});
  };

  const weiter = () => {
    if (!frage || !entwurf) return;
    const neu = antworten(a, frage.id, entwurf);
    setA(neu);
    const np = pfad(neu);
    if (np.fertig && index + 1 >= np.fragen.length) {
      setPhase("ergebnis");
      trackEvent("quiz_complete");
      nachOben();
      return;
    }
    zeige(index + 1, neu);
  };

  const zurueck = () => {
    if (index === 0) {
      setPhase("start");
      return;
    }
    zeige(index - 1, a);
  };

  const ausErgebnisZurueck = () => zeige(p.fragen.length - 1, a);

  const neu = () => {
    setA({});
    setEntwurf(undefined);
    setIndex(0);
    setPhase("start");
    nachOben();
  };

  return (
    <div ref={top} className={styles.engine}>
      {phase === "start" && (
        <div className={styles.start}>
          <div className={styles.startMain}>
            {intro}
            <button type="button" className={styles.startBtn} onClick={starten}>
              {START.knopf}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 12h15M13 6l6 6-6 6" />
              </svg>
            </button>
            <p className={styles.startNote}>{START.unterKnopf}</p>
            <p className={styles.startPrivacy}>{START.datenhinweis}</p>
          </div>
          {aside}
        </div>
      )}

      {phase === "frage" && frage && (
        <div className={styles.stage} key={frage.id}>
          <p className={styles.kicker}>PKV-Check</p>
          <QuizProgress schritt={index + 1} gesamt={geschaetzteAnzahl(a)} />
          <QuizQuestion frage={frage} wert={entwurf} onWahl={setEntwurf} onWeiter={weiter} onZurueck={zurueck} fokus />
        </div>
      )}

      {phase === "ergebnis" && e && (
        <div className={styles.stage}>
          <QuizResult e={e} onZurueck={ausErgebnisZurueck} onNeu={neu} onTermin={() => trackEvent("quiz_cta")} />
        </div>
      )}
    </div>
  );
}
