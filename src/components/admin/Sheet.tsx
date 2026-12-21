"use client";

import { useRef, useState } from "react";
import { tr, type Lang } from "@/lib/admin/lang";
import styles from "./admin.module.css";

type Props = { title: string; trigger: React.ReactNode; className?: string; label?: string; lang: Lang; children: React.ReactNode };

/** Kompaktes Fenster (am Handy von unten): Schaltfläche zeigt den Eintrag, das Fenster Einzelheiten und Aktionen. Schließt nach dem Absenden. */
export default function Sheet({ title, trigger, className, label, lang, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const close = () => dialog.current?.close();
  return (
    <>
      <button
        type="button"
        className={className}
        aria-label={label}
        onClick={() => {
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        {trigger}
      </button>
      <dialog ref={dialog} className={styles.sheet} onClose={() => setOpen(false)} onClick={(e) => e.target === dialog.current && close()} aria-label={title}>
        {open && (
          <div className={styles.sheetBody} onSubmit={() => setTimeout(close, 0)}>
            <div className={styles.sheetHead}>
              <h2>{title}</h2>
              <button type="button" className={styles.close} onClick={close} aria-label={tr(lang, "Schließen")}>
                ×
              </button>
            </div>
            {children}
          </div>
        )}
      </dialog>
    </>
  );
}
