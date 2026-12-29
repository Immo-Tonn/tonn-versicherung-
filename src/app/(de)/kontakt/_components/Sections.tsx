import ContactAside from "@/components/ui/ContactPerson/ContactAside";
import ContactPerson from "@/components/ui/ContactPerson/ContactPerson";
import Container from "@/components/ui/Container/Container";
import Icon from "@/components/ui/Icon/Icon";
import Photo from "@/components/ui/Photo/Photo";
import SectionLabel from "@/components/ui/SectionLabel/SectionLabel";
import { siteConfig } from "@/data/site";
import ContactForm from "./ContactForm";
import styles from "./Kontakt.module.css";

const hero = {
  title: "Lassen Sie uns sprechen",
  text: "Ihre Fragen. Ein persönliches Gespräch. Ein guter Anfang.",
  image: "/images/kontakt/hero-office.webp",
};

/** Zwei Sprechblasen (Terminabstimmung); gleiche Strichstärke und Größe wie die übrigen Kontakt-Symbole */
function Chat() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M5 3.500h8a2 2 0 0 1 2 2V9a2 2 0 0 1-2 2H8.500L5.500 13.500V11H5a2 2 0 0 1-2-2V5.500a2 2 0 0 1 2-2Z" />
      <path d="M11 14.500h8a2 2 0 0 1 2 2V19a2 2 0 0 1-2 2h-.5v2L15 21h-4a2 2 0 0 1-2-2v-2.500a2 2 0 0 1 2-2Z" />
    </svg>
  );
}

export function KtHero() {
  return (
    <section className={styles.hero} aria-labelledby="kt-title">
      <Photo src={hero.image} alt="" priority sizes="100vw" className={styles.heroBg} imgClassName={styles.heroImg} />
      <div className={styles.heroVeil} aria-hidden="true" />
      <Container className={styles.heroInner}>
        <SectionLabel>Kontakt</SectionLabel>
        <h1 id="kt-title" className={styles.heroTitle}>
          {hero.title}
          <i className={styles.dot} aria-hidden="true" />
        </h1>
        <p className={styles.heroText}>{hero.text}</p>
      </Container>
    </section>
  );
}

export function KtCards() {
  return (
    <section className={styles.cardsSection} aria-label="Kontaktmöglichkeiten">
      <Container>
        <ul className={styles.cards}>
          <li className={styles.card}>
            <span className={styles.cardIcon}>
              <Icon name="phone" size={28} strokeWidth={1.4} />
            </span>
            <span className={styles.cardLine} aria-hidden="true" />
            <h2>Telefon</h2>
            <div className={styles.phoneOffice}>
              <span>Büro</span>{" "}
              <a href={siteConfig.contact.phoneSecondaryHref} className={styles.phoneOfficeLink}>
                {siteConfig.contact.phoneSecondary}
                <Icon name="arrow" size={16} strokeWidth={1.6} />
              </a>
            </div>
            <div className={styles.cardAction}>
              <a href={siteConfig.contact.phoneHref} className={styles.cardBtn}>
                {siteConfig.contact.phone}
                <Icon name="arrow" size={16} strokeWidth={1.6} />
              </a>
            </div>
          </li>
          <li className={styles.card}>
            <span className={styles.cardIcon}>
              <Icon name="mail" size={28} strokeWidth={1.4} />
            </span>
            <span className={styles.cardLine} aria-hidden="true" />
            <h2>E-Mail</h2>
            <a href={siteConfig.contact.emailHref} className={styles.cardMail}>
              {siteConfig.contact.email}
            </a>
            <div className={styles.cardAction}>
              <a href={siteConfig.contact.emailHref} className={styles.cardLink}>
                E-Mail schreiben
                <Icon name="arrow" size={16} strokeWidth={1.6} />
              </a>
            </div>
          </li>
          <li className={styles.card}>
            <span className={styles.cardIcon}>
              <Chat />
            </span>
            <span className={styles.cardLine} aria-hidden="true" />
            <h2>Termin anfragen</h2>
            <p>Wählen Sie online einen passenden Termin aus. Sie bestätigen ihn per Link in der E-Mail.</p>
            <div className={styles.cardAction}>
              <a href="/termin" className={styles.cardLink}>
                Online-Termin vereinbaren
                <Icon name="arrow" size={16} strokeWidth={1.6} />
              </a>
            </div>
          </li>
        </ul>
      </Container>
    </section>
  );
}

export async function KtForm() {
  return (
    <section id="formular" className={styles.formSection} aria-labelledby="kt-form">
      <div className={styles.bg} aria-hidden="true" />
      <Container className={styles.formWrap}>
        <div className={styles.formGrid}>
          <div className={styles.formIntro}>
            <h2 id="kt-form" className={`h2 ${styles.formTitle}`}>
              Raum für Ihre Fragen
              <i className={styles.dot} aria-hidden="true" />
            </h2>
            <span className={styles.cardLine} aria-hidden="true" />
            <p className={styles.formLead}>Wählen Sie ein Thema und hinterlassen Sie Ihre Kontaktdaten.</p>
            <ContactAside locale="de" />
          </div>
          <div className={styles.panel}>
            <ContactPerson locale="de" hideFrom768 />
            <ContactForm />
          </div>
        </div>
      </Container>
    </section>
  );
}
