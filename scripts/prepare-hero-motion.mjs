#!/usr/bin/env node
/**
 * Erzeugt die Bewegungs-Ebenen des Hero-Karussells: je Motiv ein durchsichtiges WebP mit nur dem Wasser ("water") bzw. nur dem Laub ("leaf"),
 * weich ausgeblendet. Die Ebene liegt deckungsgleich über dem Foto und bewegt sich im Browser nur minimal (CSS-Transform), so entsteht
 * der Eindruck von leicht bewegtem Wasser und Laub, ohne Video.
 * Aufruf: node scripts/prepare-hero-motion.mjs   (nach scripts/prepare-hero-images.mjs)
 * Bereiche sind Polygone in Bruchteilen (0..1) des Querformat-Fotos (1774 x 887); für Hochformat-Ausschnitte werden sie umgerechnet.
 */
import sharp from "sharp";

const DIR = "public/images/home/hero";
const W = 1774;
const p = (...pts) => pts; // [x, y] Paare

// Bereiche je Motiv (Querformat)
const regions = {
  aasee: {
    water: p([0, 0.728], [0.655, 0.728], [0.655, 0.79], [0, 0.84]),
    leaf: p([0.26, 0], [1, 0], [1, 0.2], [0.94, 0.2], [0.94, 0.5], [0.84, 0.5], [0.73, 0.45], [0.6, 0.3], [0.45, 0.14], [0.3, 0.04]),
  },
  hafen: {
    water: p([0.05, 0.79], [0.15, 0.735], [0.3, 0.695], [0.45, 0.67], [0.7, 0.655], [1, 0.64], [1, 1], [0.05, 1]),
  },
  schloss: {
    leaf: [
      p([0, 0], [0.4, 0], [0.4, 0.4], [0.33, 0.55], [0.2, 0.6], [0, 0.55]),
      p([0.69, 0], [1, 0], [1, 0.48], [0.8, 0.5], [0.68, 0.38]),
    ],
  },
  steg: {
    water: p([0, 0], [1, 0], [1, 0.05], [0.88, 0.2], [0.76, 0.4], [0.62, 0.62], [0.47, 0.85], [0.37, 1], [0, 1]),
  },
  stufen: {
    water: p([0, 0.525], [0.82, 0.525], [0.64, 0.675], [0.55, 0.705], [0.43, 0.77], [0.29, 0.84], [0.15, 0.92], [0.1, 1], [0, 1]),
  },
};
// Hochformat von pier/stufen stammt aus anderen Quellen (4:3): eigene Bereiche (Bruchteile des Hochformat-Fotos)
const mobileOwn = {
  steg: { water: p([0, 0], [1, 0], [1, 0.15], [0.83, 0.26], [0.57, 0.36], [0.31, 0.48], [0.1, 0.59], [0, 0.63]) },
  stufen: { water: p([0, 0.512], [0.64, 0.512], [0.52, 0.545], [0.4, 0.58], [0.25, 0.625], [0.08, 0.65], [0, 0.655]) },
};
// Ausschnitt (left, width in Pixeln des 1774 x 887-Fotos) der Hochformat-Fotos, die aus dem Querformat geschnitten sind
const crops = { aasee: { left: 1010, width: 591 }, hafen: { left: 880, width: 591 }, schloss: { left: 650, width: 591 } };

const baseOf = { steg: "pier" }; // Datei-Präfix des Fotos, falls abweichend von der Motiv-ID
const asPolys = (r) => (Array.isArray(r[0]?.[0]) ? r : [r]);

async function layer(inFile, outFile, polys, outW, outH, transform) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${outW}" height="${outH}"><rect width="100%" height="100%" fill="black"/>${polys
    .map((poly) => `<polygon fill="white" points="${poly.map(([x, y]) => (transform ? transform(x, y) : [x, y]).map((v, i) => v * (i ? outH : outW)).join(",")).join(" ")}"/>`)
    .join("")}</svg>`;
  const mask = await sharp(Buffer.from(svg)).blur(Math.max(2, outW * 0.012)).greyscale().raw().toBuffer();
  const info = await sharp(inFile)
    .resize(outW, outH, { fit: "fill" })
    .removeAlpha()
    .joinChannel(mask, { raw: { width: outW, height: outH, channels: 1 } })
    .webp({ quality: 72, effort: 5, alphaQuality: 80 })
    .toFile(outFile);
  console.log(`${outFile}: ${info.width}x${info.height}, ${(info.size / 1024).toFixed(0)} KB`);
}

for (const [id, kinds] of Object.entries(regions)) {
  for (const [kind, r] of Object.entries(kinds)) {
    await layer(`${DIR}/${baseOf[id] ?? id}-wide.webp`, `${DIR}/${id}-${kind}-wide.webp`, asPolys(r), 1200, 600);
    // Hochformat
    const own = mobileOwn[id]?.[kind];
    if (own) await layer(`${DIR}/${baseOf[id] ?? id}-mobile.webp`, `${DIR}/${id}-${kind}-mobile.webp`, asPolys(own), 500, 750);
    else if (crops[id]) {
      const { left, width } = crops[id];
      await layer(`${DIR}/${baseOf[id] ?? id}-mobile.webp`, `${DIR}/${id}-${kind}-mobile.webp`, asPolys(r), 500, 750, (x, y) => [(x * W - left) / width, y]);
    }
  }
}
