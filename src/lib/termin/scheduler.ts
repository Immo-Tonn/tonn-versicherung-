// Hintergrundaufgabe im Server-Prozess (ein Container): alle 10 Minuten Erinnerungen senden, Anfragen verfallen lassen, alte Daten löschen.
import { runMaintenance } from "./service.ts";

const g = globalThis as unknown as { __terminScheduler?: ReturnType<typeof setInterval> };

export function startTerminScheduler() {
  if (g.__terminScheduler) return;
  const tick = () => {
    runMaintenance().catch(() => console.error("[termin] Wartungslauf fehlgeschlagen"));
  };
  g.__terminScheduler = setInterval(tick, 10 * 60_000);
  g.__terminScheduler.unref?.();
  setTimeout(tick, 30_000).unref?.();
}
