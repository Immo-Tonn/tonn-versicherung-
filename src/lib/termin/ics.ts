// Kalenderdatei (.ics, RFC 5545) für den Kunden. Zeiten in UTC ("Z"), damit jede Kalender-App sie richtig in Ortszeit umrechnet.
const fmt = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** Zeilen länger als 75 Oktette werden gefaltet (Fortsetzungszeile beginnt mit einem Leerzeichen). */
function fold(line: string): string {
  const out: string[] = [];
  let cur = "";
  for (const ch of line) {
    if (Buffer.byteLength(cur + ch) > 73) {
      out.push(cur);
      cur = " " + ch;
    } else cur += ch;
  }
  out.push(cur);
  return out.join("\r\n");
}

export function buildIcs(e: { uid: string; startMs: number; endMs: number; summary: string; description: string; location: string; organizerEmail: string; stampMs?: number; cancelled?: boolean }): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Versicherungsbuero Tonn//Termin//DE",
    "CALSCALE:GREGORIAN",
    e.cancelled ? "METHOD:CANCEL" : "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${e.uid}@tonn-versicherung.de`,
    `DTSTAMP:${fmt(e.stampMs ?? Date.now())}`,
    `DTSTART:${fmt(e.startMs)}`,
    `DTEND:${fmt(e.endMs)}`,
    `SUMMARY:${esc(e.summary)}`,
    `DESCRIPTION:${esc(e.description)}`,
    `LOCATION:${esc(e.location)}`,
    `ORGANIZER:mailto:${e.organizerEmail}`,
    ...(e.cancelled ? ["STATUS:CANCELLED", "SEQUENCE:1"] : ["STATUS:CONFIRMED", "BEGIN:VALARM", "TRIGGER:-PT1H", "ACTION:DISPLAY", `DESCRIPTION:${esc(e.summary)}`, "END:VALARM"]),
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}
