import type { Metadata, Viewport } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";
import "../globals.css";
import styles from "@/components/admin/admin.module.css";
import { getLang } from "@/lib/admin/lang-server";

const serif = Source_Serif_4({ subsets: ["latin"], variable: "--font-source-serif", display: "swap" });
const sans = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

/** Interner Bereich (nur Deutsch): eigenes Grundgerüst ohne Website-Kopf, ohne Statistik und Einwilligungsbanner, nie indexiert. */
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { default: "Intern | TONN", template: "%s | Intern" },
  robots: { index: false, follow: false },
  referrer: "no-referrer",
  manifest: "/admin.webmanifest",
  appleWebApp: { capable: true, title: "TONN Intern", statusBarStyle: "default" },
};
export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default async function AdminRootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang} className={`${serif.variable} ${sans.variable}`}>
      <body className={styles.body}>{children}</body>
    </html>
  );
}
