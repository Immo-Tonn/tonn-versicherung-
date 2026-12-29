import k from "@/app/(de)/kontakt/_components/Kontakt.module.css";
import LocalizedPageJsonLd from "@/components/seo/LocalizedPageJsonLd";
import PageJsonLd from "@/components/seo/PageJsonLd";
import ContactPerson from "@/components/ui/ContactPerson/ContactPerson";
import Container from "@/components/ui/Container/Container";
import SectionLabel from "@/components/ui/SectionLabel/SectionLabel";
import { terminContent, terminDe } from "@/i18n/content";
import { getDictionary } from "@/i18n/dictionaries";
import type { Locale } from "@/i18n/config";
import BookingForm from "./BookingForm";
import styles from "./Termin.module.css";

const PATH = "/termin";

/** Seite „Online-Termin“ (DE/EN/RU): links Überschrift, Begrüßung und eingeklappte Infos, rechts sofort die Buchung (mobil darunter). */
export default async function TerminPage({ locale }: { locale: Locale }) {
  const t = locale === "de" ? terminDe : terminContent[locale];
  const crumbs = [{ name: t.meta.crumb, path: PATH }];
  return (
    <>
      {locale === "de" ? (
        <PageJsonLd path={PATH} name={t.meta.name} description={t.meta.description} crumbs={crumbs} faq={t.faq.items} reserveAction={{ name: t.meta.name }} />
      ) : (
        <LocalizedPageJsonLd locale={locale} path={PATH} name={t.meta.name} description={t.meta.description} homeName={getDictionary(locale).common.homeName} crumbs={crumbs} faq={t.faq.items} reserveAction={{ name: t.meta.name }} />
      )}

      <section className={styles.top} aria-labelledby="tm-title">
        <Container>
          <div className={styles.topGrid}>
            <div className={styles.intro}>
              <SectionLabel>{t.hero.eyebrow}</SectionLabel>
              <h1 id="tm-title" className={styles.h1}>
                {t.hero.title}
              </h1>
              <p className={styles.introText}>{t.page.intro}</p>
              <div className={styles.greeting}>
                <p className={styles.greetingTitle}>{t.form.welcome.title}</p>
                <p className={styles.greetingWho}>{t.form.welcome.who}</p>
              </div>
            </div>

            <div id="termin-buchen" className={`${k.panel} ${styles.book}`}>
              <h2 className={styles.bookTitle}>{t.page.blockTitle}</h2>
              <ContactPerson locale={locale} />
              <BookingForm locale={locale} t={t.form} welcome={false} />
            </div>

            <div className={styles.rest}>
              <h2 className={styles.shortTitle}>{t.about.title}</h2>
              <ul className={styles.list}>
                {t.page.short.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>

              {/* Eingeklappte Abschnitte: native details/summary, der Text steht vollständig im HTML (auch für Suchmaschinen) */}
              <div className={styles.acc}>
                <details className={styles.accItem}>
                  <summary>{t.page.moreTitle}</summary>
                  <div className={styles.accBody}>
                    <h3>{t.about.title}</h3>
                    <ul className={styles.list}>
                      {t.about.items.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                    <p className={styles.status}>{t.about.status}</p>
                    <h3>{t.types.title}</h3>
                    <ul className={styles.list}>
                      {t.types.items.map((x) => (
                        <li key={x.title}>
                          <strong>{x.title}</strong>
                          <p>{x.text}</p>
                        </li>
                      ))}
                    </ul>
                    <h3>{t.languages.title}</h3>
                    <p>{t.languages.text}</p>
                    <h3>{t.forWhom.title}</h3>
                    <ul className={styles.list}>
                      {t.forWhom.items.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </div>
                </details>
              </div>

              <h2 className={styles.faqTitle}>{t.faq.title}</h2>
              <div className={styles.acc}>
                {t.faq.items.map((f) => (
                  <details key={f.q} className={styles.accItem}>
                    <summary>{f.q}</summary>
                    <div className={styles.accBody}>
                      <p>{f.a}</p>
                    </div>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
