"use client";

import { useEffect, useId, useRef, useState } from "react";
import { tr, type Lang } from "@/lib/admin/lang";
import styles from "./admin.module.css";

type Props = { label: string; name: string; autoComplete: "current-password" | "new-password"; minLength?: number; lang: Lang };

/**
 * Passwortfeld mit Auge: schaltet zwischen Punkten und Klartext. Standard ist verborgen; beim Absenden und beim Verlassen der Seite
 * wird wieder verborgen. Der Button liegt neben dem Feld (nicht im Label), damit der Name des Feldes nur „<label>“ bleibt.
 * autoComplete bleibt unverändert, damit Passwortmanager weiter funktionieren.
 */
export default function PasswordField({ label, name, autoComplete, minLength, lang }: Props) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const form = input.current?.form;
    const hide = () => setShown(false);
    form?.addEventListener("submit", hide);
    window.addEventListener("pagehide", hide);
    return () => {
      form?.removeEventListener("submit", hide);
      window.removeEventListener("pagehide", hide);
    };
  }, []);

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <div className={styles.pwWrap}>
        <input ref={input} id={id} type={shown ? "text" : "password"} name={name} required minLength={minLength} autoComplete={autoComplete} autoCapitalize="none" autoCorrect="off" spellCheck={false} />
        <button
          type="button"
          className={styles.pwToggle}
          aria-label={tr(lang, shown ? "Passwort verbergen" : "Passwort anzeigen")}
          aria-pressed={shown}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => setShown((v) => !v)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
            <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {shown && <path d="M4 4l16 16" />}
          </svg>
        </button>
      </div>
    </div>
  );
}
