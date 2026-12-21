"use client";

import { useRef } from "react";
import { langAction } from "@/app/(admin)/admin/actions";
import { tr, type Lang } from "@/lib/admin/lang";
import styles from "./admin.module.css";

/** Umschalter Deutsch / Русский. Gilt für den ganzen internen Bereich, wird im Browser gemerkt und führt auf dieselbe Seite zurück. */
export default function LangSwitch({ lang }: { lang: Lang }) {
  const path = useRef<HTMLInputElement>(null);
  const remember = () => {
    if (path.current) path.current.value = window.location.pathname + window.location.search;
  };
  return (
    <form action={langAction} className={styles.lang} aria-label={tr(lang, "Sprache")}>
      <input ref={path} type="hidden" name="pfad" defaultValue="/admin/woche" />
      <button type="submit" name="lang" value="de" aria-pressed={lang === "de"} lang="de" onClick={remember}>DE</button>
      <button type="submit" name="lang" value="ru" aria-pressed={lang === "ru"} lang="ru" onClick={remember}>RU</button>
    </form>
  );
}
