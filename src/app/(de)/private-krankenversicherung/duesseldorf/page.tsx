import CtaExtras from "@/components/ui/CtaExtras/CtaExtras";
import Link from "next/link";
import PageJsonLd from "@/components/seo/PageJsonLd";
import Button from "@/components/ui/Button/Button";
import Container from "@/components/ui/Container/Container";
import HeroShine from "@/components/ui/HeroShine/HeroShine";
import shine from "@/components/ui/HeroShine/HeroShine.module.css";
import Icon from "@/components/ui/Icon/Icon";
import Photo from "@/components/ui/Photo/Photo";
import SectionLabel from "@/components/ui/SectionLabel/SectionLabel";
import { pageMetadata } from "@/lib/seo";
import styles from "../_components/Pkv.module.css";
import { PATH, audiences, contact, crumbs, faq, finalCta, hero, howItWorks, meta, prepare, question } from "./content";

export const metadata = pageMetadata({ path: PATH, title: meta.title, description: meta.description });

const Dot = () => <i className={styles.dot} aria-hidden="true" />;

export default function Page() {
  return (
    <>
      <PageJsonLd path={PATH} name="Private Krankenversicherung für Düsseldorf" description={meta.description} crumbs={crumbs} faq={faq.items} />

      <section className={styles.hero} aria-labelledby="dus-title">
        <div className={styles.heroCopy}>
          <SectionLabel>{hero.eyebrow}</SectionLabel>
          <h1 id="dus-title" className={styles.heroTitle}>
            <span className={styles.line}>
              {hero.title}
              <Dot />
            </span>
          </h1>
          <p className={styles.heroSub}>{hero.intro}</p>
          <div className={styles.heroActions}>
            <Button href={hero.primary.href} className={shine.host}>
              {hero.primary.label}
              <HeroShine />
            </Button>
            <Link href={hero.secondary.href} className={styles.textLink}>
              {hero.secondary.label}
              <Icon name="arrow" size={16} />
            </Link>
            <CtaExtras locale="de" link={false} className={styles.heroReply} />
          </div>
          <p className={styles.heroExpert}>{hero.expert}</p>
        </div>
        <Photo src={hero.image} alt={hero.imageAlt} priority sizes="(max-width: 767px) 100vw, 55vw" position="62% 25%" className={styles.heroPhoto} />
      </section>

      <section className={styles.section} aria-labelledby="dus-question">
        <Container>
          <h2 id="dus-question" className={`h2 ${styles.h2}`}>
            {question.title}
            <Dot />
          </h2>
          <ul className={styles.tasks}>
            {question.items.map((t) => (
              <li key={t.q}>
                <strong>{t.q}</strong>
                <span>{t.a}</span>
                <Link href={t.link.href} className={styles.inlineLink}>
                  {t.link.label}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className={`${styles.section} ${styles.bgOff}`} aria-labelledby="dus-audiences">
        <Container>
          <h2 id="dus-audiences" className={`h2 ${styles.h2}`}>
            {audiences.title}
            <Dot />
          </h2>
          <p className={styles.body}>{audiences.text}</p>
          <ul className={styles.takeGrid}>
            {audiences.items.map((a) => (
              <li key={a.title} className={styles.takeCard}>
                <h3>{a.title}</h3>
                <p>{a.text}</p>
                <p>
                  <Link href={a.link.href} className={styles.inlineLink}>
                    {a.link.label}
                  </Link>
                </p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className={styles.section} aria-labelledby="dus-how">
        <Container>
          <h2 id="dus-how" className={`h2 ${styles.h2}`}>
            {howItWorks.title}
            <Dot />
          </h2>
          <ol className={styles.takeGrid}>
            {howItWorks.steps.map((s, i) => (
              <li key={s.title} className={styles.takeCard}>
                <span className={styles.takeNum} aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
          <p className={styles.takeNote}>{howItWorks.note}</p>
        </Container>
      </section>

      <section className={`${styles.bleed} ${styles.bgOff}`} aria-labelledby="dus-contact">
        <Container className={`${styles.bleedGrid} ${styles.bleedRight}`}>
          <div className={styles.bleedCopy}>
            <h2 id="dus-contact" className={`h2 ${styles.h2}`}>
              {contact.title}
              <Dot />
            </h2>
            <p className={styles.body}>{contact.text}</p>
            <Button href={contact.link.href}>{contact.link.label}</Button>
          </div>
          <Photo src={contact.image} alt={contact.imageAlt} position="50% 50%" sizes="(max-width: 767px) 100vw, 40vw" className={styles.bleedPhoto} />
        </Container>
      </section>

      <section className={styles.section} aria-labelledby="dus-prepare">
        <Container>
          <h2 id="dus-prepare" className={`h2 ${styles.h2}`}>
            {prepare.title}
            <Dot />
          </h2>
          <p className={styles.body}>{prepare.text}</p>
          <ul className={styles.body}>
            {prepare.items.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </Container>
      </section>

      <section className={`${styles.section} ${styles.bgOff}`} aria-labelledby="dus-faq">
        <Container className={styles.faqGrid}>
          <div>
            <h2 id="dus-faq" className={`h2 ${styles.h2}`}>
              {faq.title}
              <Dot />
            </h2>
          </div>
          <div className={styles.faqList}>
            {faq.items.map((item) => (
              <details key={item.q} className={styles.faqItem}>
                <summary>
                  <span>{item.q}</span>
                  <span className={styles.plus} aria-hidden="true" />
                </summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>

      <section className={`${styles.section} ${styles.bgNavy}`} aria-labelledby="dus-final">
        <Container>
          <h2 id="dus-final" className={`h2 ${styles.h2} ${styles.onDark}`}>
            {finalCta.title}
          </h2>
          <p className={styles.finalText}>{finalCta.text}</p>
          <Button href={finalCta.cta.href} variant="light">
            {finalCta.cta.label}
          </Button>
          <CtaExtras locale="de" onDark />
        </Container>
      </section>
    </>
  );
}
