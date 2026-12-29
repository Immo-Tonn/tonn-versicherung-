/**
 * PKV-Check: Ablauf und Ergebnis als reine Funktionen (ohne React, ohne Browser).
 * Inhalte stehen in config.ts.
 */
import {
  BAUSTEINE,
  ERGEBNISSE,
  FRAGEN,
  MAX_FRAGEN,
  MAX_PUNKTE,
  WARNUNGEN,
  type Antworten,
  type Bedingung,
  type Ergebnis,
  type Frage,
  type FrageId,
  type Punkt,
  type Warnung,
  type Wenn,
  type Zeile,
} from "./config.ts";

const MIN_PUNKTE = 3;

const alsListe = (w: Wenn): readonly Bedingung[] => (Array.isArray(w) ? w : [w as Bedingung]);

/** Passt die Bedingung zu den Antworten? Fehlt eine Antwort, passt die Bedingung nicht. */
export function passt(wenn: Wenn | undefined, a: Antworten): boolean {
  if (!wenn) return true;
  return alsListe(wenn).some((b) =>
    (Object.entries(b) as [FrageId, readonly string[]][]).every(([id, werte]) => a[id] !== undefined && werte.includes(a[id]!)),
  );
}

export type Pfad = {
  /** Fragen in Reihenfolge, bis einschließlich der ersten unbeantworteten */
  fragen: Frage[];
  /** true = alle nötigen Fragen sind beantwortet, das Ergebnis kann gezeigt werden */
  fertig: boolean;
};

/** Welche Fragen gelten bei diesen Antworten? */
export function pfad(a: Antworten): Pfad {
  const fragen: Frage[] = [];
  for (const f of FRAGEN) {
    if (!passt(f.wenn, a)) continue;
    fragen.push(f);
    const wert = a[f.id];
    if (wert === undefined) return { fragen, fertig: false };
    if (f.endetBei?.includes(wert)) return { fragen, fertig: true };
  }
  return { fragen, fertig: true };
}

/** Entfernt Antworten auf Fragen, die nach den übrigen Antworten nicht mehr gestellt werden (alte Verzweigung). */
export function bereinigen(a: Antworten): Antworten {
  let aktuell = { ...a };
  // mehrfach, bis sich nichts mehr ändert (eine entfernte Antwort kann weitere Fragen ausschließen)
  for (let i = 0; i < FRAGEN.length; i++) {
    const gueltig = new Set<FrageId>();
    for (const f of FRAGEN) {
      if (!passt(f.wenn, aktuell)) continue;
      gueltig.add(f.id);
      const wert = aktuell[f.id];
      // nach einer Antwort, die den Check beendet, gilt keine weitere Frage; offene Fragen dazwischen ändern nichts
      if (wert !== undefined && f.endetBei?.includes(wert)) break;
    }
    const naechste: Antworten = {};
    for (const id of Object.keys(aktuell) as FrageId[]) if (gueltig.has(id)) naechste[id] = aktuell[id];
    if (Object.keys(naechste).length === Object.keys(aktuell).length) return naechste;
    aktuell = naechste;
  }
  return aktuell;
}

/** Antwort setzen und Antworten aus einer nicht mehr gültigen Verzweigung entfernen. Unbekannte Werte werden ignoriert. */
export function antworten(a: Antworten, id: FrageId, wert: string): Antworten {
  const frage = FRAGEN.find((f) => f.id === id);
  if (!frage || !frage.optionen.some((o) => o.id === wert)) return a;
  return bereinigen({ ...a, [id]: wert });
}

/**
 * Ungefähre Gesamtzahl der Fragen für die Fortschrittsanzeige.
 * Fragen, deren Bedingung von einer noch offenen Antwort abhängt, zählen je offener Antwort nur einmal.
 */
export function geschaetzteAnzahl(a: Antworten): number {
  let n = 0;
  const offenGezaehlt = new Set<FrageId>();
  for (const f of FRAGEN) {
    if (!f.wenn) {
      n++;
    } else {
      const bedingungen = alsListe(f.wenn);
      const offen = bedingungen.flatMap((b) => (Object.keys(b) as FrageId[]).filter((id) => a[id] === undefined));
      if (offen.length === 0) {
        if (passt(f.wenn, a)) n++;
      } else {
        // möglich, wenn bei mindestens einer Bedingung alle bekannten Antworten passen
        const moeglich = bedingungen.some((b) =>
          (Object.entries(b) as [FrageId, readonly string[]][]).every(([id, werte]) => a[id] === undefined || werte.includes(a[id]!)),
        );
        // Fragen mit mehreren Alternativen (z. B. „Wichtigstes“) zählen für sich; sonst einmal je offener Antwort
        const key = bedingungen.length > 1 ? f.id : offen[0];
        if (moeglich && !offenGezaehlt.has(key)) {
          offenGezaehlt.add(key);
          n++;
        }
      }
    }
    const wert = a[f.id];
    if (wert !== undefined && f.endetBei?.includes(wert) && passt(f.wenn, a)) break;
  }
  return n;
}

export type ZeileAnzeige = { text: string; quelle?: { label: string; url: string } };

/** Bedingte Zeilen filtern; Prüfhinweise für Andreas werden nicht weitergegeben. */
function zeilen(liste: readonly Zeile[], a: Antworten): ZeileAnzeige[] {
  return liste
    .filter((z) => typeof z === "string" || passt(z.wenn, a))
    .map((z) => (typeof z === "string" ? { text: z } : { text: z.text, ...(z.quelle ? { quelle: z.quelle } : {}) }));
}

export type ErgebnisAnzeige = {
  id: Ergebnis["id"];
  titel: string;
  einleitung: string;
  warnungen: Warnung[];
  punkte: Punkt[];
  fragen: string[];
  dafuer: ZeileAnzeige[];
  dagegen: ZeileAnzeige[];
  link: Ergebnis["link"];
  terminHervorheben: boolean;
};

/** Ergebnis aus den Antworten zusammenstellen. null, wenn noch Fragen offen sind. */
export function ergebnis(a: Antworten): ErgebnisAnzeige | null {
  const sauber = bereinigen(a);
  if (!pfad(sauber).fertig) return null;
  const e = ERGEBNISSE.find((x) => passt(x.wenn, sauber));
  if (!e) return null;

  const titel = e.titelVarianten?.find((v) => passt(v.wenn, sauber))?.titel ?? e.titel;
  const eigene = e.punkte.filter((p) => passt(p.wenn, sauber));
  const zusatz = e.id === "unterGrenze" ? [] : BAUSTEINE.filter((p) => passt(p.wenn, sauber));
  const punkte = [...eigene, ...zusatz];
  for (const r of e.reserve ?? []) {
    if (punkte.length >= MIN_PUNKTE) break;
    if (!punkte.some((p) => p.titel === r.titel)) punkte.push(r);
  }

  return {
    id: e.id,
    titel,
    einleitung: e.einleitungVarianten?.find((v) => passt(v.wenn, sauber))?.text ?? e.einleitung,
    warnungen: WARNUNGEN.filter((w) => passt(w.wenn, sauber) && !w.nichtBei?.includes(e.id) && (!w.nurBei || w.nurBei.includes(e.id))),
    punkte: punkte.slice(0, MAX_PUNKTE),
    fragen: zeilen(e.fragen, sauber)
      .map((z) => z.text)
      .slice(0, MAX_FRAGEN),
    dafuer: zeilen(e.dafuer, sauber),
    dagegen: zeilen(e.dagegen, sauber),
    link: e.link,
    terminHervorheben: e.terminHervorheben && !(e.terminLeiseWenn && passt(e.terminLeiseWenn, sauber)),
  };
}
