// Besuchsmeldung für das Team (Telegram): EINE Nachricht beschreibt EINEN Besuch – woher der Besucher kam, welche Seiten er mit welchem Zeitabstand
// geöffnet und welche Kontakt- oder externen Links er angeklickt hat. Der Browser meldet nur nach Einwilligung in den Dienst „Besuchsstatistik“.
//
// Enthält KEINE personenbezogenen Daten: keine IP-Adresse, kein Ort, keine Formularinhalte, keine Namen, keine Cookies, keinen vollständigen User-Agent.
// Nur: Seitenpfad (ohne Query/Hash), Art der Aktion, Domain der Herkunft, Sprache, Browserfamilie und System, Bildschirmgröße, Uhrzeit.
import { sendTelegram } from "../notify/telegram.ts";

export type ActivityKind = "page" | "contact" | "link";
export const ACTIVITY_KINDS: readonly ActivityKind[] = ["page", "contact", "link"];
export type ActivityEvent = { kind: ActivityKind; value: string; /** Sekunden seit Beginn des Besuchs */ at: number };
export type VisitReport = {
  events: ActivityEvent[];
  part: "first" | "more";
  /** wahr, wenn etwas Wichtiges passiert ist (Kontaktklick) */
  hot: boolean;
  referrer?: string;
  locale?: string;
  viewport?: string;
  userAgent?: string;
  duration: number;
};

export const SITE_HOST = "tonn-versicherung.de";

/** Kürzt und säubert Text: keine Adressen, Query-Strings oder Steuerzeichen. */
export function clean(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " ")
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, "[e-mail]")
    .replace(/(https?:\/\/[^\s?#]+)[?#]\S*/g, "$1")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export function cleanPath(value: unknown): string {
  if (typeof value !== "string") return "";
  const path = value.split(/[?#]/)[0].replace(/[\u0000-\u001f\u007f]+/g, "").slice(0, 120);
  return path.startsWith("/") ? path : "";
}

/** Nur der Domainname, nie Pfad oder Query. */
export function cleanHost(value: unknown): string {
  if (typeof value !== "string") return "";
  const host = value.trim().toLowerCase().slice(0, 100);
  return /^[a-z0-9.-]+$/.test(host) ? host : "";
}

/** Nur Browserfamilie und System, nie den vollständigen User-Agent. */
export function describeBrowser(ua: string | null | undefined): string {
  if (!ua) return "";
  const browser = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Browser";
  const os = /iPhone|iPad/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac OS X/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "";
  return os ? `${browser} · ${os}` : browser;
}

/** Suchmaschinen, Linkvorschauen, Messwerkzeuge: keine Besucher. */
export const looksLikeBot = (ua: string | null | undefined): boolean =>
  !ua || /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|gtmetrix|preview|facebookexternalhit|embedly|monitor|uptime|curl|wget|python|node-fetch|axios|java\/|go-http/i.test(ua);

function seconds(total: number): string {
  const s = Math.max(0, Math.round(total));
  return s < 60 ? `${s} с` : `${Math.floor(s / 60)} мин ${s % 60} с`;
}

function line(e: ActivityEvent): string {
  const time = `${String(Math.round(e.at)).padStart(3, " ")} с`;
  return e.kind === "page" ? `${time} → ${e.value}` : e.kind === "contact" ? `${time} ✉️ нажали: ${e.value}` : `${time} 🔗 внешний сайт: ${e.value}`;
}

export function buildVisitMessage(report: VisitReport, now: Date = new Date()): string {
  const pages = report.events.filter((e) => e.kind === "page");
  const lines = [
    `${report.hot ? "🔥" : "👀"} Визит на сайте ${SITE_HOST}${report.part === "more" ? " (продолжение)" : ""}`,
    report.part === "first" ? `Откуда: ${report.referrer || "напрямую / неизвестно"}` : null,
    report.part === "first" ? `Страниц: ${pages.length} · на сайте ${seconds(report.duration)}` : `На сайте уже ${seconds(report.duration)}`,
    "",
    ...report.events.map(line),
    "",
    report.locale ? `Язык: ${clean(report.locale, 5)}` : null,
    report.userAgent || report.viewport ? `Устройство: ${[report.userAgent, clean(report.viewport, 16)].filter(Boolean).join(" · ")}` : null,
    `Время: ${now.toLocaleString("de-DE", { timeZone: "Europe/Berlin" })}`,
  ].filter((l): l is string => l !== null);
  return lines.join("\n").slice(0, 3800);
}

export async function reportVisit(report: VisitReport): Promise<void> {
  if (!report.events.length) return;
  await sendTelegram("activity", buildVisitMessage(report));
}
