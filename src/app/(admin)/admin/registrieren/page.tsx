import type { Metadata } from "next";
import Link from "next/link";
import { registerAction } from "@/app/(admin)/admin/actions";
import styles from "@/components/admin/admin.module.css";
import { param, type SearchParams } from "@/components/admin/Message";

export const metadata: Metadata = { title: "Passwort festlegen" };

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const sent = param(await searchParams, "m") === "sent";
  return (
    <main className={styles.auth}>
      <h1>Erstmals hier?</h1>
      {sent ? (
        <p className={styles.success} role="status">Falls die Adresse freigeschaltet ist, haben wir eine E-Mail geschickt. Der Link ist 60 Minuten gültig.</p>
      ) : (
        <>
          <p>Geben Sie Ihre freigeschaltete E-Mail-Adresse ein. Über den Link in der E-Mail legen Sie Ihr Passwort fest.</p>
          <form action={registerAction} className={styles.form}>
            <label>
              E-Mail
              <input type="email" name="email" required maxLength={200} autoComplete="username" />
            </label>
            <button type="submit" className={styles.primary}>Link senden</button>
          </form>
        </>
      )}
      <p>
        <Link href="/admin/login" prefetch={false}>Zur Anmeldung</Link>
      </p>
    </main>
  );
}
