import Container from "@/components/ui/Container/Container";
import Icon from "@/components/ui/Icon/Icon";
import { immoTonn } from "@/data/immo";
import styles from "./ImmoSection.module.css";

/** Kleiner, ruhiger Hinweis auf Immo Tonn unten auf der Startseite (kein Konkurrent zum Hauptangebot, bewusst ohne Schaltflächen-Optik). */
export default function ImmoSection() {
  return (
    <section className={styles.section} aria-labelledby="immo-title">
      <Container className={styles.inner}>
        <div className={styles.copy}>
          <h2 id="immo-title" className={styles.title}>
            {immoTonn.section.title}
          </h2>
          <p className={styles.text}>{immoTonn.section.text}</p>
        </div>
        <a className={styles.link} href={immoTonn.url} target="_blank" rel="noopener">
          {immoTonn.section.cta}
          <Icon name="arrow" size={16} />
          <span className={styles.srOnly}>{immoTonn.newTab}</span>
        </a>
      </Container>
    </section>
  );
}
