import { replyNote } from "@/i18n/content/anfragen";
import Link from "next/link";
import AboutSection from "@/components/home/AboutSection/AboutSection";
import FinalCTA from "@/components/home/FinalCTA/FinalCTA";
import Hero from "@/components/home/Hero/Hero";
import ImmoSection from "@/components/home/ImmoSection/ImmoSection";
import InsuranceSection from "@/components/home/InsuranceSection/InsuranceSection";
import LocationSection from "@/components/home/LocationSection/LocationSection";
import ProcessSection from "@/components/home/ProcessSection/ProcessSection";
import ReviewsSection from "@/components/home/ReviewsSection/ReviewsSection";
import SituationSection from "@/components/home/SituationSection/SituationSection";
import FaqList from "@/components/faq/FaqList";
import PageJsonLd from "@/components/seo/PageJsonLd";
import Container from "@/components/ui/Container/Container";
import { formatReviewMonth, reviewLabels } from "@/lib/article-review";
import { pageMetadata } from "@/lib/seo";
import styles from "./Duesseldorf.module.css";
import { PATH, REVIEW_MONTH, about, crumbs, faq, finalCta, hero, heroCredit, heroLabels, heroSlides, insurances, location, meta, process, reviews, situations, trust } from "./content";

export const metadata = pageMetadata({ path: PATH, title: meta.title, description: meta.description });

/** Versicherungsberatung für Düsseldorf: gleiche Blöcke und gleiche Reihenfolge wie die Startseite, eigene Texte. */
export default function DuesseldorfPage() {
  return (
    <>
      <PageJsonLd path={PATH} name={meta.name} description={meta.description} crumbs={crumbs} faq={faq.items} />
      <Hero content={hero} trust={trust} slides={heroSlides} labels={heroLabels} replyNote={replyNote.de} />
      <p className={styles.credit}>{heroCredit}</p>
      <SituationSection content={situations} />
      <ProcessSection content={process} />
      <AboutSection content={about} />
      <InsuranceSection content={insurances} />
      <ReviewsSection content={reviews} />
      <section className={styles.faq}>
        <Container className={styles.faqInner}>
          <FaqList items={faq.items} title={faq.title} locale="de" id="dus-faq" />
        </Container>
      </section>
      <LocationSection content={location} />
      <Container>
        <p className={styles.review}>
          {reviewLabels.de.before}
          <Link href={reviewLabels.de.href}>{reviewLabels.de.name}</Link> · {reviewLabels.de.stand}
          {formatReviewMonth(REVIEW_MONTH, "de")}
        </p>
      </Container>
      <FinalCTA content={finalCta} />
      <ImmoSection />
    </>
  );
}
