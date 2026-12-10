import { pageMetadata } from "@/lib/seo";
import SubPage from "../_sub/SubPage";
import { tarifwechsel } from "../_sub/tarifwechsel";

const title = "PKV Tarifwechsel: Möglichkeiten im Vertrag | TONN";
const description =
  "PKV Tarifwechsel nach § 204 VVG: Möglichkeiten im bestehenden Vertrag, Alterungsrückstellung, Gesundheitsprüfung und Fristen. Beratung in Münster.";

export const metadata = pageMetadata({ path: tarifwechsel.path, title, description });

export default function Page() {
  return <SubPage content={tarifwechsel} description={description} />;
}
