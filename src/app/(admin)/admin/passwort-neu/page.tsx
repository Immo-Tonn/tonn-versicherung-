import type { Metadata } from "next";
import Link from "next/link";
import { resetAction } from "@/app/(admin)/admin/actions";
import styles from "@/components/admin/admin.module.css";
import PasswordField from "@/components/admin/PasswordField";
import Message, { param, type SearchParams } from "@/components/admin/Message";
import { checkLink } from "@/lib/admin/auth";
import { tr } from "@/lib/admin/lang";
import { getLang } from "@/lib/admin/lang-server";
import LangSwitch from "@/components/admin/LangSwitch";

export const metadata: Metadata = { title: "Neues Passwort" };

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const token = param(sp, "t");
  const lang = await getLang();
  const t = (s: string) => tr(lang, s);
  return (
    <main className={styles.auth}>
      <LangSwitch lang={lang} />
      <h1>{t("Neues Passwort")}</h1>
      {token && checkLink(token, "reset") ? (
        <>
          <Message code={param(sp, "m")} />
          <form action={resetAction} className={styles.form}>
            <input type="hidden" name="t" value={token} />
            <PasswordField label={t("Neues Passwort (mindestens 10 Zeichen)")} name="password" autoComplete="new-password" minLength={10} lang={lang} />
            <PasswordField label={t("Wiederholen")} name="repeat" autoComplete="new-password" minLength={10} lang={lang} />
            <button type="submit" className={styles.primary}>{t("Passwort speichern")}</button>
          </form>
        </>
      ) : (
        <p className={styles.error} role="alert">{t("Dieser Link ist abgelaufen oder wurde schon verwendet.")}</p>
      )}
      <p>
        <Link href="/admin/passwort-vergessen" prefetch={false}>{t("Neuen Link anfordern")}</Link>
      </p>
    </main>
  );
}
