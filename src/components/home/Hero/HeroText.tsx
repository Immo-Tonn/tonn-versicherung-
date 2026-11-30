"use client";

import { useId, useState, type ReactNode } from "react";
import Icon from "@/components/ui/Icon/Icon";
import styles from "./Hero.module.css";

/**
 * Hero-Text unter der Überschrift. Der Text steht immer vollständig im HTML (auch eingeklappt, kein display: none, kein Nachladen).
 * Auf allen Bildschirmgrößen ist er standardmäßig eingeklappt und lässt sich über "Mehr" (mit kleinem Pfeil) aufklappen.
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
