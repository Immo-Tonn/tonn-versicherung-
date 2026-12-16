import { getImageProps } from "next/image";
import { heroSlides, type HeroSlide } from "@/data/hero-slides";
import type { Locale } from "@/i18n/config";
import HeroCarouselClient, { type CarouselLabels, type CarouselSlide } from "./HeroCarouselClient";

const MOBILE_MQ = "(max-width: 767px)";
const DESKTOP_MQ = "(min-width: 768px)";

const labels: Record<Locale, CarouselLabels> = {
  de: { region: "Fotos aus Münster und Umgebung", pause: "Bildwechsel anhalten", play: "Bildwechsel fortsetzen", goTo: "Foto {n} von {total} anzeigen", slide: "Foto {n} von {total}", prev: "Vorheriges Foto", next: "Nächstes Foto" },
  en: { region: "Photos of Münster and its surroundings", pause: "Pause slideshow", play: "Resume slideshow", goTo: "Show photo {n} of {total}", slide: "Photo {n} of {total}", prev: "Previous photo", next: "Next photo" },
  ru: { region: "Фотографии Мюнстера и окрестностей", pause: "Приостановить смену фото", play: "Возобновить смену фото", goTo: "Показать фото {n} из {total}", slide: "Фото {n} из {total}", prev: "Предыдущее фото", next: "Следующее фото" },
};

/**
 * Foto-Karussell im Hero der Startseite (DE/EN/RU). Server-Teil: erzeugt die next/image-Varianten (srcSet) je Motiv und Breakpoint;
 * nur das erste Foto wird mit hoher Priorität geladen und vorgeladen (je Breakpoint nur die passende Version). Die übrigen Fotos lädt
 * der Client-Teil nacheinander nach. Ohne JavaScript bleibt das erste Foto sichtbar.
 */
export default function HeroCarousel({ locale, slides: slideData = heroSlides, labels: labelOverride }: { locale: Locale; slides?: HeroSlide[]; labels?: Partial<CarouselLabels> }) {
  const common = { alt: "", sizes: "100vw", quality: 80, fill: true as const };
  const slides: CarouselSlide[] = slideData.map((s) => {
    const d = getImageProps({ ...common, src: s.desktop }).props;
    const m = getImageProps({ ...common, src: s.mobile }).props;
    return { id: s.id, alt: s.alt[locale], desktopSrc: d.src, desktopSrcSet: d.srcSet ?? "", mobileSrcSet: m.srcSet ?? "", desktopPos: s.desktopPos, motion: s.motion ?? [] };
  });
  const first = slides[0];
  return (
    <>
      <link rel="preload" as="image" imageSrcSet={first.mobileSrcSet} imageSizes="100vw" media={MOBILE_MQ} fetchPriority="high" />
      <link rel="preload" as="image" imageSrcSet={first.desktopSrcSet} imageSizes="100vw" media={DESKTOP_MQ} fetchPriority="high" />
      <HeroCarouselClient slides={slides} labels={labelOverride ? { ...labels[locale], ...labelOverride } : labels[locale]} />
    </>
  );
}
