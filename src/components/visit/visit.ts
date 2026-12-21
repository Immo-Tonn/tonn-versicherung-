"use client";

import { getConsentSnapshot } from "@/components/consent/consent-store";
import { ADMIN_MARKER } from "@/lib/admin/marker";

// Zustand des aktuellen Besuchs im Browser. Nur im Arbeitsspeicher (ein Besuch endet mit dem Schließen des Tabs): Auf dem Gerät des Besuchers wird nichts gespeichert.

type Kind = "page" | "contact" | "link";
type ActivityEvent = { k: Kind; v: string; at: number };

const OPT_OUT_KEY = "tonn-notrack";
const IDLE_FLUSH_MS = 30_000; // senden nach 30 s ohne neue Aktion
const HOT_FLUSH_MS = 3_000; // Kontaktklicks gehen fast sofort raus
const NEW_VISIT_AFTER_MS = 30 * 60 * 1000;
const MAX_EVENTS = 40;
const MIN_SINGLE_PAGE_SECONDS = 5; // ein Besuch unter 5 s ohne weitere Aktion wird nicht gemeldet

const state = {
  startedAt: 0,
  lastEventAt: 0,
  events: [] as ActivityEvent[],
  sentUpTo: 0,
  firstSent: false,
  hot: false,
  idleTimer: undefined as ReturnType<typeof setTimeout> | undefined,
  hotTimer: undefined as ReturnType<typeof setTimeout> | undefined,
};

const SOCIAL: ReadonlyArray<readonly [RegExp, string]> = [
  [/(^|\.)wa\.me$|(^|\.)whatsapp\.com$/, "WhatsApp"],
  [/(^|\.)instagram\.com$/, "Instagram"],
  [/(^|\.)facebook\.com$|(^|\.)fb\.com$/, "Facebook"],
  [/(^|\.)linkedin\.com$/, "LinkedIn"],
  [/(^|\.)t\.me$|(^|\.)telegram\.me$/, "Telegram"],
];

const storageGet = (): string | null => {
  try {
    return localStorage.getItem(OPT_OUT_KEY);
  } catch {
    return null;
  }
};

/** ?notrack=1 schaltet die Meldung im eigenen Browser des Teams ab, ?track=1 wieder an. Gespeichert wird nur dieses Kennzeichen, nur auf dem eigenen Gerät. */
export function syncOptOutFromUrl(): void {
  try {
    const params = new URLSearchParams(location.search);
    if (params.get("notrack") === "1") localStorage.setItem(OPT_OUT_KEY, "1");
    else if (params.get("track") === "1") localStorage.removeItem(OPT_OUT_KEY);
  } catch {
    /* Speicher gesperrt: es ändert sich nichts */
  }
}

export function isTrackingEnabled(): boolean {
  try {
    const force = (window as unknown as { __REPORT_FORCE?: boolean }).__REPORT_FORCE;
    if (!force && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return false;
    if (navigator.webdriver && !force) return false;
    if (/bot|crawl|spider|headless|lighthouse|preview/i.test(navigator.userAgent)) return false;
    if (storageGet() === "1") return false;
    if (document.cookie.split("; ").some((c) => c === `${ADMIN_MARKER}=1`)) return false; // eigene Besuche des Teams (angemeldet) werden nicht gemeldet
    return getConsentSnapshot().visits; // nur nach Einwilligung in den Dienst "Besuchsstatistik"
  } catch {
    return false;
  }
}

function resetVisit(now: number): void {
  state.startedAt = now;
  state.lastEventAt = now;
  state.events = [];
  state.sentUpTo = 0;
  state.firstSent = false;
  state.hot = false;
}

/** Verwirft alles bisher Gesammelte, ohne zu senden (Einwilligung widerrufen). */
export function discardVisit(): void {
  clearTimeout(state.idleTimer);
  clearTimeout(state.hotTimer);
  resetVisit(0);
  state.startedAt = 0;
}

function push(kind: Kind, value: string, hot = false): void {
  const now = Date.now();
  if (!state.startedAt || now - state.lastEventAt > NEW_VISIT_AFTER_MS) resetVisit(now);
  state.lastEventAt = now;
  if (state.events.length >= MAX_EVENTS) return;
  const last = state.events[state.events.length - 1];
  if (last && last.k === kind && last.v === value) return;
  if (kind !== "page" && state.events.some((e) => e.k === kind && e.v === value)) return; // gleicher Kontakt-/Linkklick nur einmal je Besuch
  state.events.push({ k: kind, v: value, at: Math.round((now - state.startedAt) / 1000) });
  clearTimeout(state.idleTimer);
  state.idleTimer = setTimeout(flushVisit, IDLE_FLUSH_MS);
  if (hot) {
    state.hot = true;
    clearTimeout(state.hotTimer);
    state.hotTimer = setTimeout(flushVisit, HOT_FLUSH_MS);
  }
}

export function flushVisit(): void {
  clearTimeout(state.idleTimer);
  clearTimeout(state.hotTimer);
  // Die Einwilligung kann seit dem Sammeln widerrufen worden sein.
  if (!isTrackingEnabled()) {
    discardVisit();
    return;
  }
  const pending = state.events.slice(state.sentUpTo);
  if (!pending.length) return;
  const duration = Math.round((Date.now() - state.startedAt) / 1000);
  const onlyOnePage = !state.firstSent && pending.length === 1 && pending[0].k === "page";
  if (onlyOnePage && duration < MIN_SINGLE_PAGE_SECONDS) return;
  const part = state.firstSent ? "more" : "first";
  const hot = state.hot;
  state.sentUpTo = state.events.length;
  state.firstSent = true;
  state.hot = false;
  try {
    let referrer = "";
    if (part === "first" && document.referrer) {
      const host = new URL(document.referrer).hostname;
      if (host && host !== location.hostname) referrer = host.replace(/^www\./, "");
    }
    void fetch("/api/report", {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ events: pending, part, hot, duration, referrer, locale: document.documentElement.lang, viewport: `${innerWidth}x${innerHeight}` }),
    }).catch(() => undefined);
  } catch {
    /* die Seite darf nie dadurch kaputtgehen */
  }
}

export function recordPage(pathname: string | null): void {
  if (pathname) push("page", pathname);
}

/** Kontaktklicks (Telefon, E-Mail, Messenger) und externe Links. Nur die Art des Klicks, nie Adresse oder Nummer. */
export function recordClick(target: EventTarget | null): void {
  const link = (target as Element | null)?.closest?.("a");
  if (!link) return;
  const href = link.getAttribute("href") ?? "";
  if (href.startsWith("mailto:")) return push("contact", "E-Mail", true);
  if (href.startsWith("tel:")) return push("contact", "Telefon", true);
  try {
    const url = new URL(href, location.href);
    if (url.origin === location.origin) {
      if (link.hasAttribute("download") || /\.pdf$/i.test(url.pathname)) push("contact", "PDF", true);
      return; // normale Navigation wird als Seite erfasst
    }
    const host = url.hostname.replace(/^www\./, "");
    const social = SOCIAL.find(([pattern]) => pattern.test(host));
    if (social) return push("contact", social[1], true);
    push("link", host);
  } catch {
    /* kein verständlicher Link */
  }
}
