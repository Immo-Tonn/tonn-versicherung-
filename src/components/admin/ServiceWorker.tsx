"use client";

import { useEffect } from "react";
import { ADMIN_MARKER } from "@/lib/admin/marker";

export const registerAdminWorker = () => navigator.serviceWorker.register("/admin-sw.js", { scope: "/admin", updateViaCache: "none" });

/** Meldet den Service Worker an (nötig für die Installation und für Benachrichtigungen) und setzt das Hinweis-Cookie für die Leiste auf der Website. */
export default function ServiceWorker() {
  useEffect(() => {
    // Hinweis-Cookie für die Leiste auf der Website. Wer schon vor der Einführung angemeldet war, hat es noch nicht (es wird sonst nur beim Anmelden gesetzt).
    document.cookie = `${ADMIN_MARKER}=1; path=/; max-age=${30 * 24 * 3600}; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
    if ("serviceWorker" in navigator) registerAdminWorker().catch(() => {});
  }, []);
  return null;
}
