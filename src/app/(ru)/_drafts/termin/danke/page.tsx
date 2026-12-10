import type { Metadata } from "next";
import TerminDanke from "@/components/termin/TerminDanke";
import { terminContent } from "@/i18n/content";
import { localizedPath } from "@/i18n/registry";

/** „Danke“ (ru): immer noindex, nofollow; nur Canonical. */
export const generateMetadata = (): Metadata => ({
  title: { absolute: terminContent.ru.danke.title },
  robots: { index: false, follow: false },
  alternates: { canonical: localizedPath("/termin/danke", "ru") },
});

export default function Page() {
  return <TerminDanke locale="ru" />;
}
