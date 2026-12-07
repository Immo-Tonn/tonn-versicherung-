# Hero-Karussell: Quellen und Rechte

Originale (unverändert) in diesem Ordner:

| Datei | Format | Verwendung |
| --- | --- | --- |
| aasee-wide-v2-original.png | 1774 x 887 | Desktop (neuere Version, mit Kirchturm am Ufer) |
| aasee-wide-v1-original.png | 1774 x 887 | erste Version; Quelle des Mobil-Ausschnitts 1183 x 887 (x 591) |
| hafen-wide-original.png | 1774 x 887 | Desktop; Mobil = Ausschnitt 1183 x 887 (x 300) |
| schloss-wide-v2-original.png | 1774 x 887 | Desktop (neuere Version) |
| schloss-wide-v1-original.png | 1774 x 887 | erste Version; Quelle des Mobil-Ausschnitts 1183 x 887 (x 296) |
| pier-wide-original.png | 1774 x 887 | Desktop (Steg, gehende Person) |
| pier-4x3-original.png | 1448 x 1086 | Mobil (auf 1200 x 900 skaliert; Steg, gehende Person) |
| stufen-wide-original.webp | 1774 x 887 | Desktop (Frau auf Steinstufen am Meer) |
| stufen-4x3-original.png | 1448 x 1086 | Mobil (auf 1200 x 900 skaliert; Frau auf Steinstufen am Meer) |
| prinzipalmarkt-wide-original.webp | 1981 x 794 | bisheriges Hero-Foto (Prinzipalmarkt); Desktop = public/images/home/hero-muenster.webp unverändert, Mobil = Ausschnitt 1059 x 794 (x 880) |
| unused/pier-v1-4x3-original.png | 1448 x 1086 | ersetzt (frühere Steg-Version), nicht mehr verwendet |

Optimierte Kopien: `public/images/home/hero/*.webp`, erzeugt mit `node scripts/prepare-hero-images.mjs`.

**Herkunft und Rechte:** Alle Fotos des Karussells (Aasee, Hafen, Schloss, Steg, Stufen sowie das Hero-Foto Prinzipalmarkt) sind KI-generierte Bilder, die für die Inhaberin (Natalia Tonn, tonn-versicherung.de) erzeugt wurden; Angabe der Inhaberin vom 2026-12-07. Es sind keine Fotografien realer Personen oder Orte. Die abgebildeten Personen sind nicht real. Das verwendete Generierungswerkzeug ist nicht dokumentiert. Bei Bedarf hier nachtragen und dessen Nutzungsbedingungen für gewerbliche Nutzung prüfen.

Bei einer Kennzeichnung (z. B. Bildunterschrift „KI-generiert“) entscheidet die Inhaberin.

## Ableitungen
- Hochformat-Ausschnitte (2:3, volle Bildhöhe): Aasee x 1010 (591 x 887), Hafen x 880 (591 x 887), Schloss x 650 (591 x 887), Steg x 724 (724 x 1086, aus pier-4x3), Stufen x 700 (724 x 1086, aus stufen-4x3). Prinzipalmarkt: vorhandene Dateien unverändert.
- Bewegungs-Ebenen (Wasser, Laub): `public/images/home/hero/*-water-*.webp` und `*-leaf-*.webp`, erzeugt mit `node scripts/prepare-hero-motion.mjs` aus den optimierten Fotos (durchsichtige Ausschnitte, kein neuer Bildinhalt).
