/**
 * Fotos des Startseiten-Karussells (Reihenfolge = Anzeigereihenfolge; Nr. 1 ist das bisherige Hero-Foto).
 * Dateien: public/images/home/hero (erzeugt mit scripts/prepare-hero-images.mjs aus design-source/hero-carousel).
 * desktop = Querformat 2:1, mobile = Hochformat 2:3 (Ausschnitt in voller Bildhöhe, kein Strecken; Nr. 1: bisheriges Hochformat-Foto).
 * desktopPos = object-position auf dem Desktop (Kugeln, Schloss, Personen bleiben sichtbar).
 * Herkunft: alle Fotos sind KI-generierte Bilder, für die Inhaberin erzeugt (siehe design-source/hero-carousel/SOURCES.md).
 */
export type HeroSlide = {
  id: string;
  desktop: string;
  mobile: string;
  desktopPos: string;
  /** Bewegungs-Ebenen (durchsichtige WebP, scripts/prepare-hero-motion.mjs): Wasser bzw. Laub bewegen sich minimal über dem Foto */
  motion?: ("water" | "leaf")[];
  alt: { de: string; en: string; ru: string };
};

export const heroSlides: HeroSlide[] = [
  {
    id: "prinzipalmarkt",
    desktop: "/images/home/hero-muenster.webp", // bisheriges Hero-Foto der Startseite, unverändert
    mobile: "/images/home/hero-muenster-mobil-v2.webp", // bisheriges Hochformat-Foto (2:3), unverändert
    desktopPos: "0% 50%", // wie bisher: linksbündig
    alt: {
      de: "Historische Giebelhäuser am Prinzipalmarkt in Münster",
      en: "Historic gabled houses at the Prinzipalmarkt in Münster",
      ru: "Исторические фронтонные дома на Принципальмаркте в Мюнстере",
    },
  },
  {
    id: "aasee",
    desktop: "/images/home/hero/aasee-wide.webp",
    mobile: "/images/home/hero/aasee-mobile.webp",
    desktopPos: "75% 50%",
    motion: ["water", "leaf"],
    alt: {
      de: "Menschen sitzen am Aasee im Abendlicht unter einem Baum, daneben zwei große weiße Kugeln",
      en: "People sitting by the Aasee in the evening light under a tree, next to two large white spheres",
      ru: "Люди сидят у озера Аазее в вечернем свете под деревом, рядом две большие белые сферы",
    },
  },
  {
    id: "hafen",
    desktop: "/images/home/hero/hafen-wide.webp",
    mobile: "/images/home/hero/hafen-mobile.webp",
    desktopPos: "55% 50%",
    motion: ["water"],
    alt: {
      de: "Moderne Gebäude am Hafen im Abendlicht, Spiegelung im Wasser",
      en: "Modern buildings by the harbour in the evening light, reflected in the water",
      ru: "Современные здания у гавани в вечернем свете, отражение в воде",
    },
  },
  {
    id: "schloss",
    desktop: "/images/home/hero/schloss-wide.webp",
    mobile: "/images/home/hero/schloss-mobile.webp",
    desktopPos: "50% 50%",
    motion: ["leaf"],
    alt: {
      de: "Das Schloss in Münster mit Allee, Radfahrenden und Studierenden",
      en: "The palace in Münster with its tree-lined avenue, cyclists and students",
      ru: "Дворец в Мюнстере с аллеей, велосипедистами и студентами",
    },
  },
  {
    id: "steg",
    desktop: "/images/home/hero/pier-wide.webp",
    mobile: "/images/home/hero/pier-mobile.webp",
    desktopPos: "90% 50%",
    motion: ["water"],
    alt: {
      de: "Mann in dunkelblauem Sakko geht über einen hellen Steg über türkisfarbenem Wasser",
      en: "A man in a dark blue jacket walking along a pale pier above turquoise water",
      ru: "Мужчина в тёмно-синем пиджаке идёт по светлому пирсу над бирюзовой водой",
    },
  },
  {
    id: "stufen",
    desktop: "/images/home/hero/stufen-wide.webp",
    mobile: "/images/home/hero/stufen-mobile.webp",
    desktopPos: "90% 50%",
    motion: ["water"],
    alt: {
      de: "Frau sitzt auf hellen Steinstufen am Meer und blickt auf das Wasser",
      en: "A woman sitting on pale stone steps by the sea, looking out over the water",
      ru: "Женщина сидит на светлых каменных ступенях у моря и смотрит на воду",
    },
  },
];
