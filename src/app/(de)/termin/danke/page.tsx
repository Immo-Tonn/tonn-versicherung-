import type { Metadata } from "next";
import TerminDanke from "@/components/termin/TerminDanke";
import { terminDe } from "@/i18n/content";

export const metadata: Metadata = {
  title: { absolute: terminDe.danke.title },
  robots: { index: false, follow: true },
  alternates: { canonical: "/termin/danke" },
};

export default function Page() {
  return <TerminDanke locale="de" />;
}
