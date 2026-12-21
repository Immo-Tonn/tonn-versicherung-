import type { Metadata } from "next";
import Link from "next/link";
import { confirmEmailAction } from "@/app/(admin)/admin/actions";
import styles from "@/components/admin/admin.module.css";
import { param, type SearchParams } from "@/components/admin/Message";
import { checkLink } from "@/lib/admin/auth";
import { tr } from "@/lib/admin/lang";
import { getLang } from "@/lib/admin/lang-server";
import LangSwitch from "@/components/admin/LangSwitch";

export const metadata: Metadata = { title: "E-Mail bestätigen" };

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const token = param(sp, "t");
  const done = param(sp, "m") === "ok";
  const lang = await getLang();
  const t = (s: string) => tr(lang, s);
  return (
    <main className={styles.auth}>
      <LangSwitch lang={lang} />
      <h1>{t("E-Mail bestätigen")}</h1>
      {done ? (
        <p className={styles.success} role="status">{t("Die neue Adresse ist gespeichert.")}</p>
      ) : token && checkLink(token, "email") ? (
        <form action={confirmEmailAction} className={styles.form}>
          <input type="hidden" name="t" value={token} />
          <button type="submit" className={styles.primary}>{t("Neue Adresse bestätigen")}</button>
        </form>
      ) : (
        <p className={styles.error} role="alert">{t("Dieser Link ist abgelaufen oder wurde schon verwendet.")}</p>
      )}
      <p>
        <Link href="/admin" prefetch={false}>{t("Zum internen Bereich")}</Link>
      </p>
    </main>
  );
}
