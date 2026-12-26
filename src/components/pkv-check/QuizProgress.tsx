import styles from "./PkvCheck.module.css";

/** Fortschritt: „Frage 3 von etwa 6“ und ein Balken. Die Gesamtzahl ist eine Schätzung, weil sie von den Antworten abhängt. */
export default function QuizProgress({ schritt, gesamt }: { schritt: number; gesamt: number }) {
  const total = Math.max(gesamt, schritt);
  const pct = Math.round((schritt / total) * 100);
  return (
    <div className={styles.progress}>
      <p className={styles.progressText}>
        Frage {schritt} von {total === schritt ? total : `etwa ${total}`}
      </p>
      <div className={styles.progressBar} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Fortschritt">
        <span style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
