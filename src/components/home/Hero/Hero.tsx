import { Fragment } from "react";
import Link from "next/link";
import { hero as defaultHero } from "@/data/home";
import type { HeroSlide } from "@/data/hero-slides";
import type { CarouselLabels } from "./HeroCarouselClient";
import type { TrustItem } from "../TrustBar/TrustBar";
import Button from "@/components/ui/Button/Button";
import HeroShine from "@/components/ui/HeroShine/HeroShine";
import shine from "@/components/ui/HeroShine/HeroShine.module.css";
import Container from "@/components/ui/Container/Container";
import Icon from "@/components/ui/Icon/Icon";
import HeroEyebrow from "./HeroEyebrow";
import TrustBar from "../TrustBar/TrustBar";
import HeroHeaderTone from "./HeroHeaderTone";
import HeroCarousel from "./HeroCarousel";
import HeroText from "./HeroText";
import "./hero-mobile-header.css";
import styles from "./Hero.module.css";

export default function Hero({ content: hero = defaultHero, trust, slides, labels }: { content?: typeof defaultHero; trust?: TrustItem[]; slides?: HeroSlide[]; labels?: Partial<CarouselLabels> } = {}) {
  return (
    <section className={styles.hero} aria-labelledby="hero-title" data-home-hero>
      <HeroCarousel locale="de" slides={slides} labels={labels} />
      <div className={styles.veil} aria-hidden="true" />

      <Container className={styles.content}>
        <HeroEyebrow>{hero.eyebrow}</HeroEyebrow>
        <h1 id="hero-title" className={styles.title}>
          {hero.title.split(" ").map((w, i, all) => (
            <Fragment key={w}>
              <span>
                {w}
                {i === all.length - 1 && <i className={styles.dot} aria-hidden="true" />}
              </span>
              {i < all.length - 1 && " "}
            </Fragment>
          ))}
        </h1>
        {/* div statt p: Der erste Absatz (p) unter der H1 ist der Text mit Status, Ort und Schwerpunkt */}
        <div className={styles.subtitle}>
          {hero.subtitle.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </div>
        <HeroText more="Mehr" less="Weniger">{hero.text}</HeroText>
        <div className={styles.actions}>
          <Button href={hero.primaryCta.href} size="lg" className={`${styles.primary} ${shine.host}`}>
            {hero.primaryCta.label}
            <HeroShine />
          </Button>
          <Link href={hero.secondaryCta.href} className={styles.secondary}>
            <span className={styles.play}>
              <Icon name="play" size={22} />
            </span>
            <span className={styles.secondaryLabel}>{hero.secondaryCta.label}</span>
          </Link>
          <Link href={hero.primaryCta.href} className={styles.mobileCta}>
            Online-Termin vereinbaren
            <Icon name="arrow" size={18} />
          </Link>
          {/* Nur Telefon: freier Platz unter dem Hero-Button für die feste Schaltfläche "Anrufen" (CallFab); hält die Hero-Höhe unverändert */}
          <span className={styles.callSlot} aria-hidden="true" />
        </div>
      </Container>

      <TrustBar items={trust} />
      <HeroHeaderTone />
    </section>
  );
}
