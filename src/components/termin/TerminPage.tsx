import k from "@/app/(de)/kontakt/_components/Kontakt.module.css";
import LocalizedPageJsonLd from "@/components/seo/LocalizedPageJsonLd";
import PageJsonLd from "@/components/seo/PageJsonLd";
import Container from "@/components/ui/Container/Container";
import Photo from "@/components/ui/Photo/Photo";
import SectionLabel from "@/components/ui/SectionLabel/SectionLabel";
import { terminContent, terminDe } from "@/i18n/content";
import { getDictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import BookingForm from "./BookingForm";
import styles from "./Termin.module.css";

const PATH = "/termin";

/** Seite „Online-Termin“ (DE/EN/RU): HTML-Text zuerst (Ablauf, Terminarten, Formate, Sprachen, FAQ), darunter das Buchungsformular. */
export default function TerminPage({ locale }: { locale: Locale }) {
  const t = locale === "de" ? terminDe : terminContent[locale];
  const crumbs = [{ name: t.meta.crumb, path: PATH }];
  return (
    <>
      {locale === "de" ? (
        <PageJsonLd path={PATH} name={t.meta.name} description={t.meta.description} crumbs={crumbs} faq={t.faq.items} reserveAction={{ name: t.meta.name }} />
      ) : (
        <LocalizedPageJsonLd locale={locale} path={PATH} name={t.meta.name} description={t.meta.description} homeName={getDictionary(locale).common.homeName} crumbs={crumbs} faq={t.faq.items} reserveAction={{ name: t.meta.name }} />
      )}

      <section className={k.hero} aria-labelledby="tm-title">
        <Photo src="/images/kontakt/hero-office.webp" alt="" priority sizes="100vw" className={k.heroBg} imgClassName={k.heroImg} />
        <div className={k.heroVeil} aria-hidden="true" />
        <Container className={k.heroInner}>
          <SectionLabel>{t.hero.eyebrow}</SectionLabel>
          <h1 id="tm-title" className={k.heroTitle}>
            {t.hero.title}
            <i className={k.dot} aria-hidden="true" />
          </h1>
          <p className={k.heroText}>{t.hero.text}</p>
        </Container>
      </section>

      <section className={styles.info} aria-label={t.about.title}>
        <Container>
          <div className={styles.infoGrid}>
            <div className={styles.block}>
              <h2>{t.about.title}</h2>
              <ul className={styles.list}>
                {t.about.items.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <p className={styles.status}>{t.about.status}</p>
            </div>
            <div className={styles.block}>
              <h2>{t.types.title}</h2>
              <ul className={styles.list}>
                {t.types.items.map((x) => (
                  <li key={x.title}>
                    <h3>{x.title}</h3>
                    <p>{x.text}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className={`${styles.block} ${styles.blockWide}`}>
              <h2>{t.languages.title}</h2>
              <p>{t.languages.text}</p>
              <h2 style={{ marginTop: 28 }}>{t.forWhom.title}</h2>
              <ul className={styles.list}>
                {t.forWhom.items.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      <section id="termin-buchen" className={k.formSection} aria-labelledby="tm-form">
        <div className={k.bg} aria-hidden="true" />
        <Container className={k.formWrap}>
          <div className={k.formGrid}>
            <div className={k.formIntro}>
              <h2 id="tm-form" className={`h2 ${k.formTitle}`}>
                {t.form.title}
                <i className={k.dot} aria-hidden="true" />
              </h2>
              <span className={k.cardLine} aria-hidden="true" />
              <p className={k.formLead}>{t.form.lead}</p>
            </div>
            <div className={`${k.panel} ${styles.panelWide}`}>
              <BookingForm locale={locale} t={t.form} />
            </div>
          </div>
        </Container>
      </section>

      <section className={styles.faq} aria-labelledby="tm-faq">
        <Container>
          <h2 id="tm-faq">{t.faq.title}</h2>
          <div className={styles.faqList}>
            {t.faq.items.map((f) => (
              <details key={f.q} className={styles.faqItem}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
