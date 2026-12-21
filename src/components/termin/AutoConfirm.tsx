"use client";

import { useEffect, useRef } from "react";
import styles from "./Termin.module.css";

/**
 * Bestätigt beim Öffnen des Links automatisch (Formular per POST). Mail-Scanner, die Links nur abrufen, führen kein JavaScript aus und lösen so nichts aus.
 * Ohne JavaScript bestätigt der Kunde mit der Schaltfläche.
 */
export default function AutoConfirm({ token, label }: { token: string; label: string }) {
  const form = useRef<HTMLFormElement>(null);
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    window.history.replaceState(null, "", window.location.pathname); // Link nicht in Verlauf oder Statistik behalten
    form.current?.requestSubmit();
  }, []);
  return (
    <form ref={form} method="post" action="/api/termin/bestaetigen" className={styles.actionForm}>
      <input type="hidden" name="t" value={token} />
      <button type="submit" className={styles.actionBtn}>
        {label}
      </button>
    </form>
  );
}
