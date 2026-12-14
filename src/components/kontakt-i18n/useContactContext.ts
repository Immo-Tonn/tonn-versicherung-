"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { parseContactContext, type ContactContext } from "@/lib/contact/context";

/**
 * Kontext aus dem Link zum Formular (?topic=…&audience=…&intent=…&city=…&source=…). Unbekannte Werte werden ignoriert.
 * Der Schlüssel ändert sich nur, wenn sich die Parameter ändern; das Formular wird dann einmal neu aufgebaut (z. B. Link „Kontakt“ im Menü = neutral).
 */
export function useContactContext(): { ctx: ContactContext; key: string } {
  const params = useSearchParams();
  const key = params.toString();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- key bildet die Parameter vollständig ab
  const ctx = useMemo(() => parseContactContext(params), [key]);
  return { ctx, key };
}
