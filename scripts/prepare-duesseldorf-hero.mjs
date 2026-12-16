#!/usr/bin/env node
/**
 * Erzeugt die optimierten Hero-Fotos der Seite /duesseldorf (WebP) aus den Originalen in design-source/hero-duesseldorf/.
 * Aufruf: node scripts/prepare-duesseldorf-hero.mjs
 *  - Desktop: Querformat 16:9 (1672 x 941), unverändert, nur nach WebP umkodiert (gleiche Qualität wie die übrigen Hero-Fotos).
 *  - Mobil: Hochformat 2:3 in voller Bildhöhe (627 x 941), Ausschnitt (left) je Motiv so, dass das Hauptmotiv im Bild bleibt.
 */
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const SRC = "design-source/hero-duesseldorf";
const OUT = "public/images/duesseldorf";
mkdirSync(OUT, { recursive: true });
const webp = { quality: 82, effort: 5 };

const jobs = [
  { in: "medienhafen-wide-original.png", out: "medienhafen-wide.webp" },
  { in: "rheinturm-wide-original.png", out: "rheinturm-wide.webp" },
  { in: "koenigsallee-wide-original.png", out: "koenigsallee-wide.webp" },
  { in: "medienhafen-wide-original.png", out: "medienhafen-mobile.webp", crop: { left: 560, top: 0, width: 627, height: 941 } },
  { in: "rheinturm-wide-original.png", out: "rheinturm-mobile.webp", crop: { left: 870, top: 0, width: 627, height: 941 } },
  { in: "koenigsallee-wide-original.png", out: "koenigsallee-mobile.webp", crop: { left: 200, top: 0, width: 627, height: 941 } },
];

for (const j of jobs) {
  let img = sharp(`${SRC}/${j.in}`);
  if (j.crop) img = img.extract(j.crop);
  const info = await img.webp(webp).toFile(`${OUT}/${j.out}`);
  console.log(`${j.out}: ${info.width}x${info.height}, ${(info.size / 1024).toFixed(0)} KB`);
}
