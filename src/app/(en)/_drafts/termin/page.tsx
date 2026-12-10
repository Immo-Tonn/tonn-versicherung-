import TerminPage from "@/components/termin/TerminPage";
import { terminContent } from "@/i18n/content";
import { pageMetadata } from "@/lib/seo";

/** Seite „Online-Termin“ (en) – Veröffentlichung über das Register (src/i18n/registry.ts). */
const t = terminContent.en;

export const generateMetadata = () => pageMetadata({ path: "/termin", title: t.meta.title, description: t.meta.description, locale: "en" });

export default function Page() {
  return <TerminPage locale="en" />;
}
