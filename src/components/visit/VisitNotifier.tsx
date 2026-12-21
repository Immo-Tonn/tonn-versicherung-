"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useConsent } from "@/components/consent/consent-store";
import { discardVisit, flushVisit, isTrackingEnabled, recordClick, recordPage, syncOptOutFromUrl } from "./visit";

/**
 * Meldet dem Team (eine Telegram-Nachricht pro Besuch, siehe lib/visit/report.ts), welche Seiten ein Besucher geöffnet und welche Kontakt- oder externen
 * Links er angeklickt hat. Läuft nur nach Einwilligung in den Dienst „Besuchsstatistik“ (Usercentrics) und vergisst den Besuch beim Widerruf.
 * Gesendet werden nur Seitenpfade und die Art der Aktion: nie eingegebene Texte, Adressen oder Namen. Keine Cookies, keine Speicherung für Besucher.
 */
export default function VisitNotifier() {
  const consent = useConsent();
  const pathname = usePathname();
  const enabled = consent?.visits === true && isTrackingEnabled();

  useEffect(() => {
    syncOptOutFromUrl();
  }, []);

  useEffect(() => {
    if (consent !== undefined && !consent.visits) discardVisit(); // kein oder widerrufener Einwilligung: nichts behalten
  }, [consent]);

  useEffect(() => {
    if (!enabled) return;
    const onClick = (e: MouseEvent) => recordClick(e.target);
    const onHide = () => {
      if (document.visibilityState === "hidden") flushVisit();
    };
    const onPageHide = () => flushVisit();
    document.addEventListener("click", onClick, true);
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, [enabled]);

  useEffect(() => {
    if (enabled) recordPage(pathname);
  }, [enabled, pathname]);

  return null;
}
