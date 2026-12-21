import { tr } from "@/lib/admin/lang";
import { getLang } from "@/lib/admin/lang-server";
import styles from "./admin.module.css";
import { MESSAGES } from "./format";

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;
export const param = (sp: Record<string, string | string[] | undefined>, name: string) => {
  const v = sp[name];
  return (Array.isArray(v) ? v[0] : v) ?? "";
};

export default async function Message({ code }: { code: string }) {
  if (!Object.prototype.hasOwnProperty.call(MESSAGES, code)) return null;
  const [text, error] = MESSAGES[code];
  return (
    <p className={error ? styles.error : styles.success} role={error ? "alert" : "status"}>
      {tr(await getLang(), text)}
    </p>
  );
}
