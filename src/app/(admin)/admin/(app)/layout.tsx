import LangSwitch from "@/components/admin/LangSwitch";
import Nav from "@/components/admin/Nav";
import ServiceWorker from "@/components/admin/ServiceWorker";
import styles from "@/components/admin/admin.module.css";
import { tr } from "@/lib/admin/lang";
import { getLang } from "@/lib/admin/lang-server";

// Nur Rahmen und Navigation; die Anmeldung prüft jede Seite selbst (Layouts werden beim Wechsel nicht erneut ausgeführt).
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <>
      <div className={styles.brand} aria-hidden="true">
        <i /> {tr(lang, "TONN · Intern")}
      </div>
      <LangSwitch lang={lang} />
      <Nav lang={lang} />
      <main className={styles.page}>{children}</main>
      <ServiceWorker />
    </>
  );
}
