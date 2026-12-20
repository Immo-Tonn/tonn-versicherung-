import type { Metadata } from "next";
import Link from "next/link";
import { confirmEmailAction } from "@/app/(admin)/admin/actions";
import styles from "@/components/admin/admin.module.css";
import { param, type SearchParams } from "@/components/admin/Message";
import { checkLink } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "E-Mail bestätigen" };

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const token = param(sp, "t");
  const done = param(sp, "m") === "ok";
  return (
    <main className={styles.auth}>
      <h1>E-Mail bestätigen</h1>
      {done ? (
        <p className={styles.success} role="status">Die neue Adresse ist gespeichert.</p>
      ) : token && checkLink(token, "email") ? (
        <form action={confirmEmailAction} className={styles.form}>
          <input type="hidden" name="t" value={token} />
          <button type="submit" className={styles.primary}>Neue Adresse bestätigen</button>
        </form>
      ) : (
        <p className={styles.error} role="alert">Dieser Link ist abgelaufen oder wurde schon verwendet.</p>
      )}
      <p>
        <Link href="/admin" prefetch={false}>Zum internen Bereich</Link>
      </p>
    </main>
  );
}
