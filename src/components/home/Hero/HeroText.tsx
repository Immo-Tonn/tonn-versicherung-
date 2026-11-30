"use client";

import { useId, useState, type ReactNode } from "react";
import Icon from "@/components/ui/Icon/Icon";
import styles from "./Hero.module.css";

/**
 * Hero-Text unter der Überschrift. Der Text steht immer vollständig im HTML (auch eingeklappt, kein display: none, kein Nachladen).
 * Nur auf dem Telefon (≤ 767 px, siehe CSS) ist er eingeklappt und lässt sich über "Mehr lesen" aufklappen; auf Tablet und Desktop
 * ist der Schalter ausgeblendet und der Text normal sichtbar.
 */
export default function HeroText({ children, more, less }: { children: ReactNode; more: string; less: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={styles.textWrap} data-open={open ? "" : undefined}>
      <div id={id} className={styles.textClip}>
        <p className={styles.text}>{children}</p>
      </div>
      <button type="button" className={styles.textToggle} aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        {open ? less : more}
        <Icon name="chevron" size={16} className={styles.textChevron} />
      </button>
    </div>
  );
}
