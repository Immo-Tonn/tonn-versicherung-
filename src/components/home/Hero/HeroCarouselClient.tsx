"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import styles from "./HeroCarousel.module.css";

export type CarouselSlide = {
  id: string;
  alt: string;
  desktopSrc: string;
  desktopSrcSet: string;
  mobileSrcSet: string;
  desktopPos: string;
  motion: ("water" | "leaf")[];
};
export type CarouselLabels = { region: string; pause: string; play: string; goTo: string; slide: string; prev: string; next: string };

const MOBILE_MQ = "(max-width: 767px)";
const INTERVAL = 8000; // Anzeigedauer
const FADE = 1200; // Überblendung (CSS: 1.1 s) plus Puffer, danach wird das vorherige Foto zurückgesetzt
const noop = () => () => {};
/** true erst nach der Hydration (Server und erster Client-Render: false) */
const useMounted = () => useSyncExternalStore(noop, () => true, () => false);
const useMedia = (query: string) =>
  useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
const useTabHidden = () =>
  useSyncExternalStore(
    (cb) => {
      document.addEventListener("visibilitychange", cb);
      return () => document.removeEventListener("visibilitychange", cb);
    },
    () => document.hidden,
    () => false,
  );
const fill = (tpl: string, n: number, total: number) => tpl.replace("{n}", String(n)).replace("{total}", String(total));

/**
 * Karussell-Logik: Überblendung (kein seitliches Schieben), Auto-Wechsel alle 8 s, Pause-Schalter, Indikatoren, Tastatur (Pfeile),
 * Wischen auf dem Handy (nur horizontal, vertikales Scrollen bleibt frei), Pause bei verdecktem Tab, reduzierte Bewegung = kein Auto-Wechsel.
 * Fotos: Nr. 1 ist serverseitig gerendert (hohe Priorität); jedes weitere Foto wird erst "scharf geschaltet" (Bild-Element wird gerendert),
 * wenn sein Vorgänger angezeigt wird, und erst gezeigt, wenn es vollständig geladen ist. Ladefehler: aktuelles Foto bleibt, das Motiv wird übersprungen.
 */
export default function HeroCarouselClient({ slides, labels }: { slides: CarouselSlide[]; labels: CarouselLabels }) {
  const total = slides.length;
  const [active, setActive] = useState(0);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [armed, setArmed] = useState<number[]>([0]);
  const [ready, setReady] = useState<number[]>([]);
  const [failed, setFailed] = useState<number[]>([]);
  const [userPaused, setUserPaused] = useState(false);
  const tabHidden = useTabHidden();
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const mounted = useMounted();
  const isMobile = useMedia(MOBILE_MQ);
  const activeRef = useRef(0);
  const pending = useRef<number | null>(null);
  const leaveTimer = useRef<number | undefined>(undefined);
  const controlsRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const arm = useCallback((i: number) => setArmed((a) => (a.includes(i) ? a : [...a, i])), []);
  const markReady = useCallback((i: number) => setReady((r) => (r.includes(i) ? r : [...r, i])), []);
  const markFailed = useCallback((i: number) => setFailed((f) => (f.includes(i) ? f : [...f, i])), []);

  const show = useCallback((i: number) => {
    pending.current = null;
    const cur = activeRef.current;
    if (cur === i) return;
    activeRef.current = i;
    setLeaving(cur);
    setActive(i);
    window.clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => setLeaving(null), FADE);
  }, []);

  /** Wechsel zu Foto i: sofort, wenn geladen; sonst laden lassen und danach wechseln (nie ein leerer Frame). */
  const request = useCallback(
    (i: number) => {
      if (i === active || failed.includes(i)) return;
      if (ready.includes(i)) {
        show(i);
      } else {
        pending.current = i;
        arm(i);
      }
    },
    [active, failed, ready, show, arm],
  );

  const nextOf = useCallback(
    (from: number, dir: 1 | -1) => {
      for (let k = 1; k <= total; k++) {
        const j = (from + dir * k + total * k) % total;
        if (j !== from && !failed.includes(j)) return j;
      }
      return from;
    },
    [failed, total],
  );

  // Desktop: Die Vertrauensleiste (letztes Element des Hero) liegt über dem unteren Fotorand. Ihre Höhe als CSS-Variable, damit die Punkte
  // direkt darüber stehen (unten mittig auf dem sichtbaren Foto).
  useEffect(() => {
    const root = rootRef.current;
    const bar = root?.parentElement?.lastElementChild;
    if (!root || !bar || bar === root) return;
    const set = () => root.style.setProperty("--trust-h", `${bar.getBoundingClientRect().height}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(bar);
    return () => ro.disconnect();
  }, []);

  // Aufräumen beim Entfernen der Komponente
  useEffect(() => () => window.clearTimeout(leaveTimer.current), []);

  // Ziehen/Wischen: Maus (auch auf dem Desktop, wo Text und Verlauf über dem Foto liegen) und Touch. Die Auswertung hängt am Hero-Element;
  // Start überall außer auf Links und Schaltflächen (die Textzeilen im Hero sind breite Blöcke, daher zählt Text nicht als Sperrfläche). Nur horizontale Gesten zählen,
  // vertikales Scrollen bleibt frei (touch-action: pan-y am Hero).
  const latest = useRef({ request, nextOf, active });
  useEffect(() => {
    latest.current = { request, nextOf, active };
  });
  useEffect(() => {
    const root = rootRef.current;
    const hero = root?.parentElement;
    if (!root || !hero) return;
    let start: { x: number; y: number } | null = null;
    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const t = e.target as Element;
      if (t.closest("a,button,input,textarea,select,label,summary")) return;
      start = { x: e.clientX, y: e.clientY };
    };
    // Der Wechsel wird schon während der Geste ausgelöst (nicht erst beim Loslassen): reagiert sofort und geht auch dann nicht verloren,
    // wenn der Browser die Geste danach abbricht (pointercancel).
    const swipe = (dx: number) => {
      const { request: req, nextOf: nxt, active: cur } = latest.current;
      window.getSelection()?.removeAllRanges(); // beim Ziehen über Text keine Markierung zurücklassen
      req(nxt(cur, dx < 0 ? 1 : -1));
    };
    const move = (e: PointerEvent) => {
      if (!start) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        start = null;
        swipe(dx);
      }
    };
    const up = (e: PointerEvent) => {
      const s0 = start;
      start = null;
      if (!s0) return;
      const dx = e.clientX - s0.x;
      const dy = e.clientY - s0.y;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) swipe(dx);
    };
    const cancel = () => {
      start = null;
    };
    hero.addEventListener("pointerdown", down);
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerup", up);
    hero.addEventListener("pointercancel", cancel);
    return () => {
      hero.removeEventListener("pointerdown", down);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerup", up);
      hero.removeEventListener("pointercancel", cancel);
    };
  }, []);

  // Nächstes Foto vorbereiten (erst wenn das aktuelle fertig geladen ist)
  useEffect(() => {
    if (!mounted || !ready.includes(active)) return;
    // Spar-Modus oder sehr langsame Verbindung: keine weiteren Fotos nachladen (Foto 1 bleibt stehen)
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (conn?.saveData || /^(slow-)?2g$/.test(conn?.effectiveType ?? "")) return;
    // Das zweite Foto wird erst nach dem Laden der Seite plus 2,5 s angefordert, damit es die übrigen Bilder der Startseite (Berater, Karten) nicht ausbremst.
    const delay = armed.length <= 1 ? 2500 : 400;
    let t = 0;
    const go = () => {
      t = window.setTimeout(() => arm(nextOf(active, 1)), delay);
    };
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      window.removeEventListener("load", go);
      window.clearTimeout(t);
    };
  }, [mounted, ready, active, armed.length, arm, nextOf]);

  // Ausstehenden Wechsel ausführen, sobald das Foto geladen ist; bei Ladefehler abbrechen
  useEffect(() => {
    const p = pending.current;
    if (p === null) return;
    if (ready.includes(p)) show(p);
    else if (failed.includes(p)) pending.current = null;
  }, [ready, failed, show]);

  // Auto-Wechsel
  const auto = mounted && !userPaused && !tabHidden && !reduced && total > 1;
  useEffect(() => {
    if (!auto) return;
    const t = window.setTimeout(() => request(nextOf(active, 1)), INTERVAL);
    return () => window.clearTimeout(t);
  }, [auto, active, ready, failed, request, nextOf]);

  // Manuelle Wahl: Wechsel + Zähler beginnt neu (der Auto-Effekt hängt an `active`; bei gleichem Foto passiert nichts)
  const choose = (i: number) => request(i);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const j = nextOf(active, e.key === "ArrowRight" ? 1 : -1);
    request(j);
    window.requestAnimationFrame(() => controlsRef.current?.querySelectorAll<HTMLButtonElement>("[data-dot]")[j]?.focus());
  };

  const running = auto;
  const imgProps = (s: CarouselSlide, i: number) => ({
    ref: (el: HTMLImageElement | null) => {
      if (el && el.complete && el.naturalWidth > 0) markReady(i);
    },
    className: styles.img,
    sizes: "100vw",
    style: { ["--pos-d" as string]: s.desktopPos },
    decoding: "async" as const,
    draggable: false,
    onLoad: () => markReady(i),
    onError: () => markFailed(i),
  });

  return (
    <div
      ref={rootRef}
      className={styles.root}
      role="region"
      aria-roledescription="carousel"
      aria-label={labels.region}
      data-paused={!running}
    >
      <div className={styles.slides} aria-live={running ? "off" : "polite"}>
        {slides.map((s, i) => {
          if (!armed.includes(i)) return null;
          const state = i === active ? "active" : i === leaving ? "leaving" : "idle";
          return (
            <div
              key={s.id}
              className={styles.slide}
              data-state={state}
              role="group"
              aria-roledescription="slide"
              aria-label={fill(labels.slide, i + 1, total)}
              aria-hidden={i === active ? undefined : true}
            >
              {i === 0 ? (
                /* Foto 1 ist serverseitig als <picture> ausgeliefert (Art Direction, nur die passende Version wird geladen) */
                <picture>
                  <source media={MOBILE_MQ} srcSet={s.mobileSrcSet} sizes="100vw" />
                  <img {...imgProps(s, i)} alt={i === active ? s.alt : ""} src={s.desktopSrc} srcSet={s.desktopSrcSet} fetchPriority="high" loading="eager" />
                </picture>
              ) : (
                /* Nachgeladene Fotos: genau eine Version, gewählt per matchMedia (ein dynamisch erzeugtes <picture> lädt in manchen Browsern beide Quellen) */
                // eslint-disable-next-line @next/next/no-img-element -- next/image-Varianten kommen als srcSet vom Server
                <img {...imgProps(s, i)} alt={i === active ? s.alt : ""} src={s.desktopSrc} srcSet={isMobile ? s.mobileSrcSet : s.desktopSrcSet} fetchPriority="low" loading="eager" />
              )}
              {/* Bewegungs-Ebenen: nur am angezeigten Foto und nur ohne reduzierte Bewegung; Wasser und Laub bewegen sich minimal (CSS) */}
              {!reduced && (i === active || i === leaving) && s.motion.map((kind) => (
                // eslint-disable-next-line @next/next/no-img-element -- kleine, vorbereitete WebP-Ebenen mit Transparenz
                <img key={kind} className={`${styles.img} ${styles.motion} ${kind === "water" ? styles.water : styles.leaf}`} src={`/images/home/hero/${s.id}-${kind}-${isMobile ? "mobile" : "wide"}.webp`} alt="" aria-hidden="true" draggable={false} loading="eager" decoding="async" style={{ ["--pos-d" as string]: s.desktopPos }} />
              ))}
            </div>
          );
        })}
      </div>

      {mounted && total > 1 && (
        <>
          <button type="button" className={`${styles.arrow} ${styles.arrowPrev}`} onClick={() => request(nextOf(active, -1))} aria-label={labels.prev}>
            <svg viewBox="0 0 10 16" aria-hidden="true">
              <path d="M8 1.5 2 8l6 6.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button type="button" className={`${styles.arrow} ${styles.arrowNext}`} onClick={() => request(nextOf(active, 1))} aria-label={labels.next}>
            <svg viewBox="0 0 10 16" aria-hidden="true">
              <path d="M2 1.5 8 8l-6 6.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </>
      )}

      {mounted && total > 1 && (
        <div className={styles.controls} ref={controlsRef} onKeyDown={onKeyDown}>
          {!reduced && (
            <button type="button" className={styles.pause} onClick={() => setUserPaused((p) => !p)} aria-label={userPaused ? labels.play : labels.pause} aria-pressed={userPaused}>
              {userPaused ? (
                <svg viewBox="0 0 16 16" width="8" height="8" aria-hidden="true">
                  <path d="M4.5 3v10l8-5-8-5Z" fill="currentColor" />
                </svg>
              ) : (
                <svg viewBox="0 0 16 16" width="8" height="8" aria-hidden="true">
                  <path d="M4 3h2.6v10H4V3Zm5.4 0H12v10H9.4V3Z" fill="currentColor" />
                </svg>
              )}
            </button>
          )}
          <div className={styles.dots}>
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                data-dot
                className={styles.dot}
                aria-label={fill(labels.goTo, i + 1, total)}
                aria-current={i === active ? "true" : undefined}
                data-active={i === active}
                disabled={failed.includes(i)}
                onClick={() => choose(i)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
