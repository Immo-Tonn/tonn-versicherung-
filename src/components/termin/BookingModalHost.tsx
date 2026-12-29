"use client";

import dynamic from "next/dynamic";
import { useEffect, useId, useRef, useState } from "react";
import type { L } from "@/lib/termin/labels";
import styles from "./Termin.module.css";

const Content = dynamic(() => import("./BookingModalContent"), { ssr: false });

const CLOSE: Record<L, string> = { de: "Fenster schließen", en: "Close window", ru: "Закрыть окно" };
/** /termin, /en/termin, /ru/termin (mit oder ohne Schrägstrich am Ende) */
const TERMIN_PATH = /^\/(?:(en|ru)\/)?termin\/?$/;

/**
 * Öffnet das Buchungsformular in einem Fenster, sobald jemand auf einen Link zur Seite „Online-Termin“ klickt
 * (Hero, Kopfzeile, Fußzeile, Kontaktseite, Fachseiten). Die Links bleiben echte Links auf /termin: Ohne JavaScript,
 * bei Strg-/Cmd-Klick, im neuen Tab und für Suchmaschinen führen sie auf die Seite. Auf der Terminseite selbst öffnet sich kein Fenster.
 */
export default function BookingModalHost() {
  const uid = useId();
  const titleId = `${uid}-title`;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [run, setRun] = useState(0); // 0 = nie geöffnet; jede Öffnung setzt das Formular zurück
  const [open, setOpen] = useState(false);
  const [locale, setLocale] = useState<L>("de");

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download") || a.hasAttribute("data-no-modal")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      const m = TERMIN_PATH.exec(url.pathname);
      if (!m || TERMIN_PATH.test(window.location.pathname)) return;
      // Capture-Phase: vor dem Link von Next.js, der sonst selbst navigiert
      e.preventDefault();
      e.stopPropagation();
      setLocale((m[1] as L | undefined) ?? "de");
      setRun((n) => n + 1);
      setOpen(true);
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    const d = dialogRef.current;
    if (open && d && !d.open) d.showModal();
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open, run]);

  if (run === 0) return null;
  const close = () => {
    dialogRef.current?.close();
    setOpen(false);
  };
  return (
    <dialog
      key={run}
      ref={dialogRef}
      className={styles.modal}
      aria-labelledby={titleId}
      onClose={() => setOpen(false)}
      onClick={(e) => {
        if (e.target === dialogRef.current) close(); // Klick auf den abgedunkelten Hintergrund
      }}
    >
      <div className={styles.modalBody}>
        <button type="button" className={styles.modalClose} onClick={close} aria-label={CLOSE[locale]}>
          <span aria-hidden="true">×</span>
        </button>
        {open && <Content locale={locale} titleId={titleId} onClose={close} />}
      </div>
    </dialog>
  );
}
