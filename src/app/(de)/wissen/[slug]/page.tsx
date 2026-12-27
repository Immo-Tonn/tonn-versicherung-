import { Fragment } from "react";
import CtaExtras from "@/components/ui/CtaExtras/CtaExtras";
import ShortCallBlock, { shortCallIndex } from "@/components/ui/CtaExtras/ShortCallBlock";
import { hasShortCall } from "@/i18n/content/anfragen";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import FaqList from "@/components/faq/FaqList";
import Button from "@/components/ui/Button/Button";
import Container from "@/components/ui/Container/Container";
import SectionLabel from "@/components/ui/SectionLabel/SectionLabel";
import { BOOKING_HREF } from "@/data/booking";
import { siteConfig } from "@/data/site";
import { formatReviewMonth, reviewLabels } from "@/lib/article-review";
import { ids, pageMetadata, SOCIAL_PREVIEW_IMAGE } from "@/lib/seo";
import { articleCtaHref, bySlug, published, type Block } from "../_lib/articles";
import { articleSeo } from "../_lib/seo";
import styles from "./Article.module.css";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return published().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = bySlug(slug);
  if (!a) return {};
  const seo = articleSeo[a.slug];
  return pageMetadata({
    path: `/wissen/${a.slug}`,
    title: seo?.title ?? `${a.metaTitle} | TONN`,
    description: seo?.description ?? a.description,
    type: "article",
  });
}

function render(b: Block, i: number, ctaTo: string = BOOKING_HREF) {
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
    case "link":
      return (
        <p key={i}>
          <Link href={b.href} className={styles.inlineLink}>
            {b.text}
          </Link>
        </p>
      );
    case "cta":
      return (
        <aside key={i} className={styles.midCta}>
          <p>{b.text}</p>
          <div className={styles.ctaRow}>
            <Button href={ctaTo} size="lg" arrow={false}>
              {b.label}
            </Button>
            <p>
              Oder rufen Sie an:{" "}
              <a className={styles.phone} href={siteConfig.contact.phoneHref}>
                {siteConfig.contact.phone}
              </a>
            </p>
          </div>
        </aside>
      );
    case "example":
      return (
        <aside key={i} className={styles.example}>
          <p className={styles.exampleLabel}>Beispiel</p>
          <p>{b.text}</p>
        </aside>
      );
  }
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const a = bySlug(slug);
  if (!a) notFound();
  const ctaTo = articleCtaHref(a);

  const url = `${siteConfig.url}/wissen/${a.slug}`;
  const seoDescription = articleSeo[a.slug]?.description ?? a.description;
  // datePublished/dateModified nur, wenn in articles.ts tatsächlich eingetragen. Die fachliche Prüfung (nur Monat bekannt) steht als reviewedBy an der WebPage,
  // nicht als author und nicht als Datum.
  const articleMeta: Record<string, unknown> = {};
  if (a.publishedAt) articleMeta.datePublished = a.publishedAt;
  if (a.updatedAt ?? a.publishedAt) articleMeta.dateModified = a.updatedAt ?? a.publishedAt;
  const fmt = (iso: string) => new Date(iso).toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  // Ein @graph statt eines Arrays: sonst melden Prüfwerkzeuge für das äußere Array einen Eintrag ohne @type.
  const graph = [
    {
      "@type": "Article",
      "@id": `${url}#article`,
      headline: a.title,
      description: seoDescription,
      inLanguage: "de-DE",
      url,
      mainEntityOfPage: { "@type": "WebPage", "@id": url, ...(a.review ? { reviewedBy: { "@id": ids.person() } } : {}) },
      isPartOf: { "@id": ids.website() },
      articleSection: a.topic,
      image: `${siteConfig.url}${SOCIAL_PREVIEW_IMAGE.url}`, // dasselbe Bild wie og:image dieser Seite
      publisher: { "@id": ids.organization() },
      ...articleMeta,
      citation: a.sources.map((s) => ({ "@type": "CreativeWork", name: s.label, url: s.url })),
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Startseite", item: siteConfig.url },
        { "@type": "ListItem", position: 2, name: "Ratgeber", item: `${siteConfig.url}/wissen` },
        { "@type": "ListItem", position: 3, name: a.title, item: url },
      ],
    },
    // FAQPage nur aus den sichtbaren Fragen und Antworten des Beitrags
    ...(a.faq?.length
      ? [
          {
            "@type": "FAQPage",
            "@id": `${url}#faq`,
            mainEntity: a.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          },
        ]
      : []),
  ];
  const jsonLd = { "@context": "https://schema.org", "@graph": graph };
  const related = a.related.map((s) => bySlug(s)).filter((x) => x !== undefined);

  return (
    <article className={styles.page} aria-labelledby="art-title">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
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
                <Link href="/wissen">Ratgeber</Link>
              </li>
              <li>
                <span className={styles.sep} aria-hidden="true">
                  /
                </span>
                <span className={styles.current} aria-current="page">
                  {a.title}
                </span>
              </li>
            </ol>
          </nav>
          <SectionLabel>{a.topic}</SectionLabel>
          <h1 id="art-title" className={styles.title}>
            {a.title}
          </h1>
          {(a.review || a.publishedAt || a.updatedAt) && (
            <p className={styles.editorial}>
              {a.review && (
                <span>
                  {reviewLabels.de.before}
                  <Link href={reviewLabels.de.href}>{reviewLabels.de.name}</Link> · {a.review.stand ? reviewLabels.de.stand : ""}
                  {formatReviewMonth(a.review.month, "de")}
                </span>
              )}
              {a.publishedAt && <span>Veröffentlicht: {fmt(a.publishedAt)}</span>}
              {a.updatedAt && <span>Aktualisiert: {fmt(a.updatedAt)}</span>}
            </p>
          )}
          <div className={styles.answer}>
            <p className={styles.answerLabel}>Kurz beantwortet</p>
            <p>{a.answer}</p>
          </div>
          <div className={styles.body}>
            {a.blocks.map((b, i) => (
              <Fragment key={i}>
                {i === shortCallIndex(a.blocks) && <ShortCallBlock slug={a.slug} locale="de" />}
                {render(b, i, ctaTo)}
              </Fragment>
            ))}
          </div>

          {a.faq?.length ? <FaqList items={a.faq} locale="de" id="art-faq" /> : null}

          <section className={styles.sources} aria-labelledby="art-sources">
            <h2 id="art-sources" className={styles.h2}>
              Quellen
            </h2>
            <ul>
              {a.sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>

          {related.length > 0 && (
            <section className={styles.related} aria-labelledby="art-related">
              <h2 id="art-related" className={styles.h2}>
                Weiterlesen
              </h2>
              <ul>
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link href={`/wissen/${r.slug}`}>{r.title}</Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className={styles.cta}>
            <h2 className={styles.h2}>{a.cta?.title ?? "Noch eine Frage offen?"}</h2>
            <p>{a.cta?.text ?? "Besprechen wir, was die Informationen für Ihre persönliche Situation bedeuten."}</p>
            <div className={styles.ctaRow}>
              <Button href={ctaTo} size="lg" arrow={false}>
                {a.cta?.label ?? "Persönliches Gespräch vereinbaren"}
              </Button>
              <p>
                Oder rufen Sie an:{" "}
                <a className={styles.phone} href={siteConfig.contact.phoneHref}>
                  {siteConfig.contact.phone}
                </a>
              </p>
            </div>
            {hasShortCall(a.slug) && <CtaExtras locale="de" reply={false} />}
          </div>
        </div>
      </Container>
    </article>
  );
}
