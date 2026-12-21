import type { Metadata } from "next";
import Link from "next/link";
import { registerAction } from "@/app/(admin)/admin/actions";
import styles from "@/components/admin/admin.module.css";
import { param, type SearchParams } from "@/components/admin/Message";
import { tr } from "@/lib/admin/lang";
import { getLang } from "@/lib/admin/lang-server";
import LangSwitch from "@/components/admin/LangSwitch";

export const metadata: Metadata = { title: "Passwort festlegen" };

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const sent = param(await searchParams, "m") === "sent";
  const lang = await getLang();
  const t = (s: string) => tr(lang, s);
  return (
    <main className={styles.auth}>
      <LangSwitch lang={lang} />
      <h1>{t("Erstmals hier?")}</h1>
      {sent ? (
        <p className={styles.success} role="status">{t("Falls die Adresse freigeschaltet ist, haben wir eine E-Mail geschickt. Der Link ist 60 Minuten gültig.")}</p>
      ) : (
        <>
          <p>{t("Geben Sie Ihre freigeschaltete E-Mail-Adresse ein. Über den Link in der E-Mail legen Sie Ihr Passwort fest.")}</p>
          <form action={registerAction} className={styles.form}>
            <label>
              {t("E-Mail")}
              <input type="email" name="email" required maxLength={200} autoComplete="username" />
            </label>
            <button type="submit" className={styles.primary}>{t("Link senden")}</button>
          </form>
        </>
      )}
      <p>
        <Link href="/admin/login" prefetch={false}>{t("Zur Anmeldung")}</Link>
      </p>
    </main>
  );
}
