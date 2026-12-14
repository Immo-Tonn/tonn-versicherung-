// Kontext einer Kontaktanfrage (Thema, Zielgruppe, Ziel, Angebotsregion, Herkunft): ein Vertrag für Links, Formular, Server und Analytics.
// Reine Funktionen ohne React/Next, damit alles testbar ist. Alle Werte stammen aus festen Listen; alles andere wird ignoriert.

export const CTX_TOPICS = ["pkv", "bu", "kapitalanlage", "weitere"] as const;
export const AUDIENCES = ["beamte", "angestellte", "selbststaendige", "bereits-versichert"] as const;
export const INTENTS = ["consultation", "offer-review", "tariff-review"] as const;
export const CITIES = ["muenster", "duesseldorf"] as const;
export const SOURCES = ["pkv", "pkv-beamte", "pkv-angestellte", "pkv-selbststaendige", "pkv-tarifwechsel", "pkv-duesseldorf", "bu"] as const;

export type CtxTopic = (typeof CTX_TOPICS)[number];
export type Audience = (typeof AUDIENCES)[number];
export type Intent = (typeof INTENTS)[number];
export type City = (typeof CITIES)[number];
export type Source = (typeof SOURCES)[number];
export type ContactContext = { topic?: CtxTopic; audience?: Audience; intent?: Intent; city?: City; source?: Source };

const KEYS = ["topic", "audience", "intent", "city", "source"] as const;
const LISTS: Record<(typeof KEYS)[number], readonly string[]> = { topic: CTX_TOPICS, audience: AUDIENCES, intent: INTENTS, city: CITIES, source: SOURCES };

/** Wert der Themenauswahl im Formular (TOPICS in src/app/(de)/kontakt/_lib/schema.ts); gesendet wird immer der deutsche Wert. */
export const TOPIC_VALUE: Record<CtxTopic, string> = {
  pkv: "Private Krankenversicherung",
  bu: "Berufsunfähigkeit",
  kapitalanlage: "Kapitalanlage",
  weitere: "Weitere Versicherungen",
};
const PKV = TOPIC_VALUE.pkv;

type Getter = { get(name: string): string | null } | Record<string, unknown> | null | undefined;

function read(source: Getter, key: string): string | undefined {
  if (!source || typeof source !== "object") return undefined;
  const raw = typeof (source as { get?: unknown }).get === "function" ? (source as { get(n: string): unknown }).get(key) : (source as Record<string, unknown>)[key];
  const v = Array.isArray(raw) ? raw[0] : raw;
  return typeof v === "string" ? v.trim() : undefined;
}

/** Liest den Kontext aus URLSearchParams oder einem Objekt (z. B. JSON-Body). Unbekannte Schlüssel und Werte werden ignoriert. */
export function parseContactContext(source: Getter): ContactContext {
  const ctx: Record<string, string> = {};
  for (const key of KEYS) {
    const v = read(source, key);
    if (v && LISTS[key].includes(v)) ctx[key] = v;
  }
  return ctx as ContactContext;
}

/** Link zum Formular, z. B. /kontakt?topic=pkv&audience=beamte&intent=consultation&source=pkv-beamte#formular (feste Reihenfolge). */
export function contactHref(ctx: ContactContext = {}, anchor = true): string {
  const clean = parseContactContext(ctx as Record<string, unknown>);
  const query = KEYS.filter((k) => clean[k]).map((k) => `${k}=${clean[k]}`).join("&");
  return `/kontakt${query ? `?${query}` : ""}${anchor ? "#formular" : ""}`;
}

/** Bevorzugte Themenauswahl (deutscher Wert) oder leer. */
export const presetTopic = (ctx: ContactContext): string => (ctx.topic ? TOPIC_VALUE[ctx.topic] : "");

/**
 * Gleicht den Kontext mit dem aktuell gewählten Thema ab (Formular und Server). Passt etwas nicht mehr zum Thema, entfällt es:
 * Kategorie nur beim gleichen Thema; Zielgruppe, Region und Angebotsprüfung/Tarifprüfung nur bei der PKV. Die Herkunft (source) bleibt immer.
 */
export function reconcileContext(ctx: ContactContext, formTopic: string): ContactContext {
  const out: ContactContext = {};
  const sameTopic = !ctx.topic || TOPIC_VALUE[ctx.topic] === formTopic;
  if (ctx.topic && TOPIC_VALUE[ctx.topic] === formTopic) out.topic = ctx.topic;
  const pkv = formTopic === PKV;
  if (pkv && ctx.audience) out.audience = ctx.audience;
  if (ctx.intent === "consultation" ? sameTopic : pkv && ctx.intent) out.intent = ctx.intent;
  if (pkv && ctx.city) out.city = ctx.city;
  if (ctx.source) out.source = ctx.source;
  return out;
}

/** Kontext aus dem JSON-Body der Anfrage: erst allowlist-Prüfung, dann Abgleich mit dem gewählten Thema. */
export const contextFromBody = (body: unknown, formTopic: string): ContactContext => reconcileContext(parseContactContext(body as Record<string, unknown>), formTopic);

/** Nur diese Schlüssel mit Listenwerten gehen an Google Analytics (nie Name, E-Mail, Telefon oder Nachricht). */
export const analyticsParams = (ctx: ContactContext): Record<string, string> => parseContactContext(ctx as Record<string, unknown>) as Record<string, string>;

export type ContextLabels = {
  lead: string;
  region: string;
  topic: Record<CtxTopic, string>;
  /** Satzende der Beratung je Zielgruppe („PKV-Beratung für Beamte“) und Kurzform in Klammern */
  audienceFor: Record<Audience, string>;
  audienceShort: Record<Audience, string>;
  intent: { pkv: Record<Intent, string> };
  city: Record<City, string>;
};

export const LABELS_DE: ContextLabels = {
  lead: "Ihr Anliegen:",
  region: "Angebotsregion",
  topic: { pkv: "PKV-Beratung", bu: "Beratung zur Berufsunfähigkeitsversicherung", kapitalanlage: "Beratung zur Kapitalanlage", weitere: "Beratung zu weiteren Versicherungen" },
  audienceFor: { beamte: "für Beamte", angestellte: "für Angestellte", selbststaendige: "für Selbstständige", "bereits-versichert": "für bereits privat Versicherte" },
  audienceShort: { beamte: "Beamte", angestellte: "Angestellte", selbststaendige: "Selbstständige", "bereits-versichert": "bereits privat versichert" },
  intent: { pkv: { consultation: "PKV-Beratung", "offer-review": "PKV-Angebot prüfen lassen", "tariff-review": "PKV-Tarif prüfen lassen" } },
  city: { muenster: "Münster", duesseldorf: "Düsseldorf" },
};

/** Zusammenfassung für die Anzeige: „PKV-Beratung für Beamte“, „PKV-Angebot prüfen lassen (Beamte)“, ggf. „Angebotsregion: Düsseldorf“. Leer, wenn es nichts anzuzeigen gibt. */
export function summarize(ctx: ContactContext, labels: ContextLabels = LABELS_DE): { text: string; region: string } {
  let text = "";
  if (ctx.topic === "pkv") {
    const intent = ctx.intent ?? "consultation";
    text = labels.intent.pkv[intent];
    if (ctx.audience) text += intent === "consultation" ? ` ${labels.audienceFor[ctx.audience]}` : ` (${labels.audienceShort[ctx.audience]})`;
  } else if (ctx.topic) text = labels.topic[ctx.topic];
  const region = text && ctx.city ? `${labels.region}: ${labels.city[ctx.city]}` : "";
  return { text, region };
}

/** Herkunft (Seite) für die E-Mail an das Büro – immer deutsch. */
export const SOURCE_LABELS: Record<Source, string> = {
  pkv: "Seite „Private Krankenversicherung“",
  "pkv-beamte": "Seite „PKV für Beamte“",
  "pkv-angestellte": "Seite „PKV für Angestellte“",
  "pkv-selbststaendige": "Seite „PKV für Selbstständige“",
  "pkv-tarifwechsel": "Beitrag „Tarifwechsel in der PKV“",
  "pkv-duesseldorf": "Seite „PKV für Düsseldorf“",
  bu: "Seite „Berufsunfähigkeitsversicherung“",
};

/** Zeilen für die E-Mail (feste, deutsche Beschriftungen aus den Listen; nie Text aus der Anfrage). */
export function contextRows(ctx: ContactContext): [string, string][] {
  const rows: [string, string][] = [];
  const { text } = summarize(ctx);
  if (text) rows.push(["Anliegen (aus dem Link)", text]);
  if (ctx.audience) rows.push(["Zielgruppe", LABELS_DE.audienceShort[ctx.audience]]);
  if (ctx.intent) rows.push(["Ziel", ctx.topic === "pkv" || ctx.intent !== "consultation" ? LABELS_DE.intent.pkv[ctx.intent] : "Beratung"]);
  if (ctx.city) rows.push(["Angebotsregion (Seite, nicht Wohnort)", LABELS_DE.city[ctx.city]]);
  if (ctx.source) rows.push(["Herkunft der Anfrage", SOURCE_LABELS[ctx.source]]);
  return rows;
}
