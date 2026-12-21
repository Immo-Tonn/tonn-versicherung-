import type { Metadata } from "next";
import Link from "next/link";
import { forgotAction } from "@/app/(admin)/admin/actions";
import styles from "@/components/admin/admin.module.css";
import { param, type SearchParams } from "@/components/admin/Message";
import { tr } from "@/lib/admin/lang";
import { getLang } from "@/lib/admin/lang-server";
import LangSwitch from "@/components/admin/LangSwitch";

export const metadata: Metadata = { title: "Passwort vergessen" };

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const sent = param(await searchParams, "m") === "sent";
  const lang = await getLang();
  const t = (s: string) => tr(lang, s);
  return (
    <main className={styles.auth}>
      <LangSwitch lang={lang} />
      <h1>{t("Passwort vergessen")}</h1>
      {sent ? (
        <p className={styles.success} role="status">{t("Wenn es zu dieser Adresse ein Konto gibt, haben wir einen Link geschickt. Er ist 60 Minuten gültig.")}</p>
      ) : (
        <form action={forgotAction} className={styles.form}>
          <label>
            {t("E-Mail")}
            <input type="email" name="email" required autoComplete="username" />
          </label>
          <button type="submit" className={styles.primary}>{t("Link senden")}</button>
        </form>
      )}
      <p>
        <Link href="/admin/login" prefetch={false}>{t("Zur Anmeldung")}</Link>
      </p>
      <p>
        <Link href="/admin/registrieren" prefetch={false}>{t("Erstmals hier? Passwort festlegen")}</Link>
      </p>
    </main>
  );
}
