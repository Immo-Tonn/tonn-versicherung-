"use client";

import { useEffect } from "react";

export const registerAdminWorker = () => navigator.serviceWorker.register("/admin-sw.js", { scope: "/admin", updateViaCache: "none" });

/** Meldet den Service Worker an (nötig für die Installation und für Benachrichtigungen). */
export default function ServiceWorker() {
  useEffect(() => {
    if ("serviceWorker" in navigator) registerAdminWorker().catch(() => {});
  }, []);
  return null;
}
