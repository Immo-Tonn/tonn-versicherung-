import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { loginAction } from "@/app/(admin)/admin/actions";
import styles from "@/components/admin/admin.module.css";
import PasswordField from "@/components/admin/PasswordField";
import { param, type SearchParams } from "@/components/admin/Message";
import { tr } from "@/lib/admin/lang";
import { getLang } from "@/lib/admin/lang-server";
import { currentUser } from "@/lib/admin/session";
import LangSwitch from "@/components/admin/LangSwitch";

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
  const lang = await getLang();
  const t = (s: string) => tr(lang, s);
  return (
    <main className={styles.auth}>
      <LangSwitch lang={lang} />
      <h1>{t("Anmelden")}</h1>
      {NOTE[code] && <p className={code === "credentials" || code === "rate" ? styles.error : styles.success} role="alert">{t(NOTE[code])}</p>}
      <form action={loginAction} className={styles.form}>
        <label>
          {t("E-Mail")}
          <input type="email" name="email" required autoComplete="username" />
        </label>
        <PasswordField label={t("Passwort")} name="password" autoComplete="current-password" lang={lang} />
        <button type="submit" className={styles.primary}>{t("Anmelden")}</button>
      </form>
      <p>
        <Link href="/admin/passwort-vergessen" prefetch={false}>{t("Passwort vergessen?")}</Link>
      </p>
      <p>
        <Link href="/admin/registrieren" prefetch={false}>{t("Erstmals hier? Passwort festlegen")}</Link>
      </p>
    </main>
  );
}
