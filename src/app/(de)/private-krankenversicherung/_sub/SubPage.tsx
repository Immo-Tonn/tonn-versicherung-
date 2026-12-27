import CtaExtras from "@/components/ui/CtaExtras/CtaExtras";
import { Fragment } from "react";
import Link from "next/link";
import FaqList from "@/components/faq/FaqList";
import PageJsonLd from "@/components/seo/PageJsonLd";
import Button from "@/components/ui/Button/Button";
import Container from "@/components/ui/Container/Container";
import SectionLabel from "@/components/ui/SectionLabel/SectionLabel";
import { contactHref } from "@/lib/contact/context";
import { MID_CTA_AFTER_SECTIONS, type SubBlock, type SubPageContent } from "./types";
import styles from "./Sub.module.css";

const PKV_PATH = "/private-krankenversicherung";

const AUD = { beamte: "beamte", angestellte: "angestellte", selbststaendige: "selbststaendige" } as const;
const SRC = { beamte: "pkv-beamte", angestellte: "pkv-angestellte", selbststaendige: "pkv-selbststaendige" } as const;
type Slug = keyof typeof AUD;

function render(b: SubBlock, i: number) {
  switch (b.t) {
    case "h2":
      return (
        <h2 key={i} className={styles.h2}>
          {b.text}
        </h2>
      );
    case "h3":
      return (
        <h3 key={i} className={styles.h3}>
          {b.text}
        </h3>
      );
    case "p":
      return <p key={i}>{b.text}</p>;
    case "ul":
      return (
        <ul key={i} className={styles.list}>
          {b.items.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      );
    case "note":
      return (
        <aside key={i} className={styles.note}>
          <p className={styles.noteLabel}>{b.label}</p>
          <p>{b.text}</p>
        </aside>
      );
    case "link":
      return (
        <p key={i}>
          <Link href={b.href} className={styles.inlineLink}>
            {b.text}
          </Link>
        </p>
      );
  }
}

type Props = { content: SubPageContent; description: string };

export default function SubPage({ content, description }: Props) {
  const slug = (content.path.split("/").pop() ?? "beamte") as Slug;
  const consultHref = contactHref({ topic: "pkv", audience: AUD[slug], intent: "consultation", source: SRC[slug] });
  const midAfter = MID_CTA_AFTER_SECTIONS[content.path.split("/").pop() ?? ""] ?? 0;
  const midIndex = content.blocks.map((b, i) => (b.t === "h2" ? i : -1)).filter((i) => i >= 0)[midAfter];
  return (
    <article className={styles.page} aria-labelledby="pkv-sub-title">
      {/* WebPage + BreadcrumbList; Organization/WebSite stammen aus dem globalen Markup */}
      <PageJsonLd
        path={content.path}
        name={content.title}
        description={description}
        crumbs={[
          { name: "Private Krankenversicherung", path: PKV_PATH },
          { name: content.crumb, path: content.path },
        ]}
        faq={content.faq}
      />
      <Container>
        <div className={styles.column}>
          <nav className={styles.crumbs} aria-label="Brotkrumen">
            <ol>
              <li>
                <Link href="/">Startseite</Link>
              </li>
              <li>
                <span className={styles.sep} aria-hidden="true">
                  /
                </span>
                <Link href={PKV_PATH}>Private Krankenversicherung</Link>
              </li>
              <li>
                <span className={styles.sep} aria-hidden="true">
                  /
                </span>
                <span className={styles.current} aria-current="page">
                  {content.crumb}
                </span>
              </li>
            </ol>
          </nav>

          <SectionLabel>Private Krankenversicherung</SectionLabel>
          <h1 id="pkv-sub-title" className={styles.title}>
            {content.title}
          </h1>

          <p className={styles.byline}>
            Andreas Tonn, Versicherungsvertreter (Mehrfachagent) nach § 34d GewO
            {content.updated && <> · Stand: {content.updated}</>}
          </p>

          <div className={styles.answer}>
            <p className={styles.answerLabel}>Kurz beantwortet</p>
            <p>{content.answer}</p>
          </div>

          <div className={styles.body}>
            {content.blocks.map((b, i) => {
              return (
                <Fragment key={i}>
                  {i === midIndex && (
                    <div className={styles.midCta}>
                      <Button href={consultHref} size="lg">
                        Persönliches Gespräch anfragen
                      </Button>
                    </div>
                  )}
                  {render(b, i)}
                </Fragment>
              );
            })}
          </div>

          {content.faq && <FaqList items={content.faq} locale="de" id="pkv-sub-faq" />}

          {content.firstTalk && (
            <section className={styles.firstTalk} aria-labelledby="pkv-sub-first">
              <h2 id="pkv-sub-first" className={styles.h2}>
                {content.firstTalk.title}
              </h2>
              <p>{content.firstTalk.text}</p>
              <ul>
                {content.firstTalk.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              <Button href={consultHref} size="lg">
                {content.firstTalk.cta}
              </Button>
            </section>
          )}

          <div className={styles.cta}>
            <h2 className={styles.h2}>Wie passt die private Krankenversicherung zu Ihrer Situation?</h2>
            <p>Wir besprechen Ihre Situation persönlich und vergleichen gemeinsam passende Tarife. Verglichen werden die Tarife der Versicherer, mit denen wir zusammenarbeiten.</p>
            <Button href={consultHref} size="lg">
              Erstgespräch vereinbaren
            </Button>
            <CtaExtras locale="de" />
          </div>

          <section className={styles.sources} aria-labelledby="pkv-sub-sources">
            <h2 id="pkv-sub-sources" className={styles.h2}>
              Quellen
            </h2>
            <ul>
              {content.sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </Container>
    </article>
  );
}
