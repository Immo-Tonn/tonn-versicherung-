import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { loginAction } from "@/app/(admin)/admin/actions";
import styles from "@/components/admin/admin.module.css";
import PasswordField from "@/components/admin/PasswordField";
import { param, type SearchParams } from "@/components/admin/Message";
import { currentUser } from "@/lib/admin/session";

export const metadata: Metadata = { title: "Anmelden" };

const NOTE: Record<string, string> = {
  credentials: "E-Mail-Adresse oder Passwort ist nicht richtig.",
  rate: "Zu viele Versuche. Bitte warten Sie 15 Minuten.",
  logout: "Sie sind abgemeldet.",
  reset: "Passwort geändert. Bitte melden Sie sich an.",
};

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  if (await currentUser()) redirect("/admin/woche");
  const code = param(await searchParams, "m");
  return (
    <main className={styles.auth}>
      <h1>Anmelden</h1>
      {NOTE[code] && <p className={code === "credentials" || code === "rate" ? styles.error : styles.success} role="alert">{NOTE[code]}</p>}
      <form action={loginAction} className={styles.form}>
        <label>
          E-Mail
          <input type="email" name="email" required autoComplete="username" />
        </label>
        <PasswordField label="Passwort" name="password" autoComplete="current-password" />
        <button type="submit" className={styles.primary}>Anmelden</button>
      </form>
      <p>
        <Link href="/admin/passwort-vergessen" prefetch={false}>Passwort vergessen?</Link>
      </p>
      <p>
        <Link href="/admin/registrieren" prefetch={false}>Erstmals hier? Passwort festlegen</Link>
      </p>
    </main>
  );
}
