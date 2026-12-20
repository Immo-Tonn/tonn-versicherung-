import styles from "./admin.module.css";
import { MESSAGES } from "./format";

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;
export const param = (sp: Record<string, string | string[] | undefined>, name: string) => {
  const v = sp[name];
  return (Array.isArray(v) ? v[0] : v) ?? "";
};

export default function Message({ code }: { code: string }) {
  if (!Object.prototype.hasOwnProperty.call(MESSAGES, code)) return null;
  const [text, error] = MESSAGES[code];
  return (
    <p className={error ? styles.error : styles.success} role={error ? "alert" : "status"}>
      {text}
    </p>
  );
}
