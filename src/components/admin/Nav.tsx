"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { tr, type Lang } from "@/lib/admin/lang";
import styles from "./admin.module.css";

const ITEMS = [
  ["/admin/tag", "Tag"],
  ["/admin/woche", "Woche"],
  ["/admin/monat", "Monat"],
  ["/admin/termine", "Termine"],
  ["/admin/eintragen", "Eintragen"],
  ["/admin/abwesenheit", "Abwesenheit"],
  ["/admin/einstellungen", "Einstellungen"],
] as const;

/** Reiter oben, bleiben beim Blättern stehen; am Handy seitlich verschiebbar. */
export default function Nav({ lang }: { lang: Lang }) {
  const path = usePathname();
  const tabs = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // aktiven Reiter in die Mitte rücken, ohne die Seite selbst zu verschieben
    const box = tabs.current;
    const active = box?.querySelector<HTMLElement>("[aria-current]");
    if (box && active) box.scrollLeft = active.offsetLeft - (box.clientWidth - active.offsetWidth) / 2;
  }, [path]);
  return (
    <nav className={styles.nav} aria-label={tr(lang, "Interner Bereich")}>
      <div ref={tabs} className={styles.tabs}>
        {ITEMS.map(([href, label]) => (
          <Link key={href} href={href} prefetch={false} aria-current={path === href ? "page" : undefined}>
            {tr(lang, label)}
          </Link>
        ))}
        <Link href="/" prefetch={false} className={styles.siteLink}>
          {tr(lang, "Zur Website")}
        </Link>
      </div>
    </nav>
  );
}
