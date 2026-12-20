import type { Metadata } from "next";
import Link from "next/link";
import { forgotAction } from "@/app/(admin)/admin/actions";
import styles from "@/components/admin/admin.module.css";
import { param, type SearchParams } from "@/components/admin/Message";

export const metadata: Metadata = { title: "Passwort vergessen" };

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const sent = param(await searchParams, "m") === "sent";
  return (
    <main className={styles.auth}>
      <h1>Passwort vergessen</h1>
      {sent ? (
        <p className={styles.success} role="status">Wenn es zu dieser Adresse ein Konto gibt, haben wir einen Link geschickt. Er ist 60 Minuten gültig.</p>
      ) : (
        <form action={forgotAction} className={styles.form}>
          <label>
            E-Mail
            <input type="email" name="email" required autoComplete="username" />
          </label>
          <button type="submit" className={styles.primary}>Link senden</button>
        </form>
      )}
      <p>
        <Link href="/admin/login" prefetch={false}>Zur Anmeldung</Link>
      </p>
      <p>
        <Link href="/admin/registrieren" prefetch={false}>Erstmals hier? Passwort festlegen</Link>
      </p>
    </main>
  );
}
