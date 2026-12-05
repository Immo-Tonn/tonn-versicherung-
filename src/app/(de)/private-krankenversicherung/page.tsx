import PageJsonLd from "@/components/seo/PageJsonLd";
import TippBanner from "@/components/tipp/TippBanner";
import { pageMetadata } from "@/lib/seo";
import PkvTerms from "./_components/PkvTerms";
import { faq, risk, terms } from "./_components/content";
import { PkvAbout, PkvCompare, PkvFaq, PkvFinalCta, PkvHero, PkvPay, PkvProcess, PkvRisk, PkvSecondOpinion, PkvTargets, PkvTrust } from "./_components/Sections";

const path = "/private-krankenversicherung";
const title = "Private Krankenversicherung Münster – Beratung | Tonn";
const description =
  "PKV-Beratung in Münster: Versicherungsvertreter (Mehrfachagent) Andreas Tonn erklärt Wechsel, Beiträge und Alternativen. Erstgespräch vereinbaren.";

export const metadata = pageMetadata({ path, title, description });

export default function Page() {
  return (
    <>
      <PageJsonLd
        path={path}
        name="Private Krankenversicherung"
        description={description}
        crumbs={[{ name: "Private Krankenversicherung", path }]}
        service={{
          name: "Beratung zur privaten Krankenversicherung",
          serviceType: "Versicherungsberatung und -vermittlung: private Krankenversicherung",
          description,
        }}
        faq={faq.items}
      />
      <PkvHero />
      <PkvTrust />
      <TippBanner locale="de" />
      <PkvTargets />
      <PkvProcess />
      <PkvRisk />
      <PkvPay />
      <PkvCompare />
      <PkvAbout />
      <PkvSecondOpinion />
      <PkvFaq />
      <PkvFinalCta />
      <PkvTerms terms={terms} labels={risk.results} />
    </>
  );
}
