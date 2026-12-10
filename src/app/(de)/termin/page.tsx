import TerminPage from "@/components/termin/TerminPage";
import { terminDe } from "@/i18n/content";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ path: "/termin", title: terminDe.meta.title, description: terminDe.meta.description });

export default function Page() {
  return <TerminPage locale="de" />;
}
