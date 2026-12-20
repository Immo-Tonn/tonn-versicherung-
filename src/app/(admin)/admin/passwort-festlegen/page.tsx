import type { Metadata } from "next";
import Link from "next/link";
import { setPasswordAction } from "@/app/(admin)/admin/actions";
import styles from "@/components/admin/admin.module.css";
import PasswordField from "@/components/admin/PasswordField";
import Message, { param, type SearchParams } from "@/components/admin/Message";
import { checkLink } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Passwort festlegen" };

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const token = param(sp, "t");
  return (
    <main className={styles.auth}>
      <h1>Passwort festlegen</h1>
      {token && checkLink(token, "register") ? (
        <>
          <Message code={param(sp, "m")} />
          <form action={setPasswordAction} className={styles.form}>
            <input type="hidden" name="t" value={token} />
            <PasswordField label="Passwort (mindestens 10 Zeichen)" name="password" autoComplete="new-password" minLength={10} />
            <PasswordField label="Wiederholen" name="repeat" autoComplete="new-password" minLength={10} />
            <button type="submit" className={styles.primary}>Zugang anlegen</button>
          </form>
        </>
      ) : (
        <p className={styles.error} role="alert">Dieser Link ist abgelaufen oder wurde schon verwendet.</p>
      )}
      <p>
        <Link href="/admin/registrieren" prefetch={false}>Neuen Link anfordern</Link>
      </p>
    </main>
  );
}
