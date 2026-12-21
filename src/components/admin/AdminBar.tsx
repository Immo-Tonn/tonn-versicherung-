"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { logoutAction } from "@/app/(admin)/admin/actions";
import { ADMIN_MARKER } from "@/lib/admin/marker";
import styles from "./AdminBar.module.css";

/**
 * Kleine Leiste auf der öffentlichen Website, nur für angemeldete Mitarbeiter: zurück zum internen Bereich und Abmelden.
 * Erkennung über ein Hinweis-Cookie (enthält keine Zugangsdaten), im Browser gelesen: Die öffentlichen Seiten bleiben dadurch statisch und
 * Besucher sowie Suchmaschinen sehen die Leiste nie.
 */
const subscribe = () => () => {};
const read = () => document.cookie.split("; ").some((c) => c === `${ADMIN_MARKER}=1`);

export default function AdminBar() {
  const on = useSyncExternalStore(subscribe, read, () => false); // Server und erster Aufruf: aus, danach je nach Cookie
  if (!on) return null;
  return (
    <div className={styles.bar} role="region" aria-label="Interner Bereich">
      <span className={styles.label}>Intern</span>
      <Link href="/admin/woche" prefetch={false} className={styles.link}>
        Zum Kabinett
      </Link>
      <form action={logoutAction}>
        <button type="submit" className={styles.link}>
          Abmelden
        </button>
      </form>
    </div>
  );
}
