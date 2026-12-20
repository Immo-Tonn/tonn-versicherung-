import Nav from "@/components/admin/Nav";
import ServiceWorker from "@/components/admin/ServiceWorker";
import styles from "@/components/admin/admin.module.css";

// Nur Rahmen und Navigation; die Anmeldung prüft jede Seite selbst (Layouts werden beim Wechsel nicht erneut ausgeführt).
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className={styles.brand} aria-hidden="true">
        <i /> TONN · Intern
      </div>
      <Nav />
      <main className={styles.page}>{children}</main>
      <ServiceWorker />
    </>
  );
}
