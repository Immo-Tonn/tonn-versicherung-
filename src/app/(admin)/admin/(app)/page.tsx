import { redirect } from "next/navigation";
import { requireUser } from "@/lib/admin/session";

/** Startseite des internen Bereichs ist die Wochenansicht. */
export default async function Page() {
  await requireUser();
  redirect("/admin/woche");
}
