#!/usr/bin/env node
/**
 * Erzeugt die optimierten Hero-Karussell-Fotos (WebP) aus den Originalen in design-source/hero-carousel/.
 * Aufruf: node scripts/prepare-hero-images.mjs
 *  - Desktop: Querformat 2:1 (Breitformate unverändert, nur nach WebP umkodiert).
 *  - Mobil: Hochformat 2:3 (Ausschnitte in voller Bildhöhe, kein Strecken). Der Ausschnitt (left) ist je Motiv so gewählt, dass die
 *    Hauptmotive im Ausschnitt bleiben: Kugeln und Sonne (Aasee), Glasfassaden (Hafen), Turm und Mittelbau (Schloss), Person (Steg, Stufen).
 *  - Prinzipalmarkt: Desktop und Mobil bleiben die bisherigen Hero-Fotos (public/images/home/hero-muenster.webp und hero-muenster-mobil-v2.webp).
 */
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const SRC = "design-source/hero-carousel";
const OUT = "public/images/home/hero";
mkdirSync(OUT, { recursive: true });
const webp = { quality: 82, effort: 5 };

const jobs = [
  // Desktop (1774 x 887)
  { in: "aasee-wide-v2-original.png", out: "aasee-wide.webp" },
  { in: "hafen-wide-original.png", out: "hafen-wide.webp" },
  { in: "schloss-wide-v2-original.png", out: "schloss-wide.webp" },
  { in: "pier-wide-original.png", out: "pier-wide.webp" },
  { in: "stufen-wide-original.webp", out: "stufen-wide.webp" },
  // Mobil: Hochformat 2:3 in voller Bildhöhe
  { in: "aasee-wide-v2-original.png", out: "aasee-mobile.webp", crop: { left: 1010, top: 0, width: 591, height: 887 } },
  { in: "hafen-wide-original.png", out: "hafen-mobile.webp", crop: { left: 880, top: 0, width: 591, height: 887 } },
  { in: "schloss-wide-v2-original.png", out: "schloss-mobile.webp", crop: { left: 650, top: 0, width: 591, height: 887 } },
  { in: "pier-4x3-original.png", out: "pier-mobile.webp", crop: { left: 724, top: 0, width: 724, height: 1086 } },
  { in: "stufen-4x3-original.png", out: "stufen-mobile.webp", crop: { left: 700, top: 0, width: 724, height: 1086 } },
];

for (const j of jobs) {
  let img = sharp(`${SRC}/${j.in}`);
  if (j.crop) img = img.extract(j.crop);
  const info = await img.webp(webp).toFile(`${OUT}/${j.out}`);
  console.log(`${j.out}: ${info.width}x${info.height}, ${(info.size / 1024).toFixed(0)} KB`);
}
