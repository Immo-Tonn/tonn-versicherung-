"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { isLang, LANG_COOKIE } from "@/lib/admin/lang";
import { changePassword, completeRegistration, confirmEmailChange, login, logout, passwordProblem, requestEmailChange, requestPasswordReset, requestRegistration, resetPassword } from "@/lib/admin/auth";
import { assertSameOrigin, clearSessionCookie, requestIp, requireAction, sessionToken, setSessionCookie } from "@/lib/admin/session";
import { hasSubscription, removeSubscription, saveSubscription } from "@/lib/push/push";
import { addAbsence, quickBlock, removeBlock, removeSeries } from "@/lib/termin/blocks";
import { DEFAULT_MANUAL_MINUTES, manualEntry, officeDecide } from "@/lib/termin/service";
import { MAX_WINDOWS_PER_DAY, writeSettings, type Windows } from "@/lib/termin/settings";
import { getDb } from "@/lib/termin/store";

// Jede Aktion prüft Herkunft und Anmeldung selbst. In Weiterleitungen stehen nur Kürzel, keine Personendaten.
const text = (f: FormData, name: string) => String(f.get(name) ?? "");
const back = (f: FormData) => {
  const target = text(f, "zurueck");
  return /^\/admin\/(woche(\?w=\d{4}-\d{2}-\d{2})?|tag\?d=\d{4}-\d{2}-\d{2}(&ganz=1)?|termine(\?f=(heute|woche|alle|vergangen))?|abwesenheit)$/.test(target) ? target : "/admin/woche";
};
const withMessage = (path: string, code: string) => `${path}${path.includes("?") ? "&" : "?"}m=${code}`;

// Sprache wählen: Cookie setzen und zur selben Seite zurück (nur Pfade im internen Bereich; Meldungen aus der Adresse entfallen).
export async function langAction(f: FormData) {
  await assertSameOrigin();
  const lang = text(f, "lang");
  if (isLang(lang)) (await cookies()).set(LANG_COOKIE, lang, { sameSite: "lax", path: "/admin", maxAge: 365 * 24 * 3600 });
  const url = new URL(text(f, "pfad") || "/admin/woche", "http://x");
  url.searchParams.delete("m");
  redirect(pathOk(url.pathname + url.search));
}
const pathOk = (p: string) => (/^\/admin(\/[a-z-]+)?(\?[\w=&%.~-]*)?$/.test(p) ? p : "/admin/woche");

export async function loginAction(f: FormData) {
  await assertSameOrigin();
  const result = await login(text(f, "email"), text(f, "password"), await requestIp());
  if (!result.ok) redirect(`/admin/login?m=${result.error}`);
  await setSessionCookie(result.token, result.expires);
  redirect("/admin/woche");
}

export async function logoutAction() {
  await requireAction();
  logout(await sessionToken());
  await clearSessionCookie();
  redirect("/admin/login?m=logout");
}

// E-Mails erst nach der Antwort versenden: so verrät auch die Antwortzeit nicht, ob eine Adresse bekannt ist.
export async function registerAction(f: FormData) {
  await assertSameOrigin();
  const email = text(f, "email");
  const ip = await requestIp();
  after(() => requestRegistration(email, ip));
  redirect("/admin/registrieren?m=sent");
}

export async function setPasswordAction(f: FormData) {
  await assertSameOrigin();
  const token = text(f, "t");
  const problem = passwordProblem(text(f, "password"), text(f, "repeat"));
  if (problem) redirect(`/admin/passwort-festlegen?t=${encodeURIComponent(token)}&m=${problem}`);
  const session = await completeRegistration(token, text(f, "password"));
  if (!session) redirect("/admin/passwort-festlegen?m=invalid");
  await setSessionCookie(session.token, session.expires);
  redirect("/admin/woche");
}

export async function forgotAction(f: FormData) {
  await assertSameOrigin();
  const email = text(f, "email");
  const ip = await requestIp();
  after(() => requestPasswordReset(email, ip));
  redirect("/admin/passwort-vergessen?m=sent");
}

export async function resetAction(f: FormData) {
  await assertSameOrigin();
  const token = text(f, "t");
  const problem = passwordProblem(text(f, "password"), text(f, "repeat"));
  if (problem) redirect(`/admin/passwort-neu?t=${encodeURIComponent(token)}&m=${problem}`);
  redirect((await resetPassword(token, text(f, "password"))) ? "/admin/login?m=reset" : "/admin/passwort-neu?m=invalid");
}

export async function confirmEmailAction(f: FormData) {
  await assertSameOrigin();
  redirect(confirmEmailChange(text(f, "t")) ? "/admin/email-bestaetigen?m=ok" : "/admin/email-bestaetigen?m=invalid");
}

export async function quickBlockAction(f: FormData) {
  await requireAction();
  const ok = quickBlock(text(f, "date"), text(f, "time"), text(f, "dauer"), text(f, "note"), Date.now(), text(f, "bis"));
  redirect(withMessage(back(f), ok ? "blocked" : "invalid"));
}

export async function unblockAction(f: FormData) {
  await requireAction();
  if (text(f, "series")) removeSeries(text(f, "series"));
  else removeBlock(text(f, "id"));
  redirect(withMessage(back(f), "unblocked"));
}

export async function decideAction(f: FormData) {
  await requireAction();
  const status = text(f, "status") === "verschoben" ? "verschoben" : "abgesagt";
  const result = await officeDecide(text(f, "id"), status, text(f, "note"));
  redirect(withMessage(back(f), result === "ok" ? status : result));
}

export async function manualAction(f: FormData) {
  await requireAction();
  const result = await manualEntry({ type: text(f, "type"), minutes: Number(text(f, "minutes") || DEFAULT_MANUAL_MINUTES), date: text(f, "date"), time: text(f, "time"), name: text(f, "name"), phone: text(f, "phone"), email: text(f, "email"), note: text(f, "note") });
  const code = result === "ok" ? "added" : result === "ok_mailed" ? "added_mailed" : result;
  // aus der Tagesansicht zurück zum Tag, aus dem Formular zur Liste (bei Fehlern zum Formular)
  if (text(f, "zurueck")) redirect(withMessage(back(f), code));
  redirect(result === "ok" || result === "ok_mailed" || result === "send_failed" ? `/admin/termine?m=${code}` : `/admin/eintragen?m=${code}`);
}

export async function absenceAction(f: FormData) {
  await requireAction();
  const from = text(f, "from");
  const count = addAbsence({ from, to: text(f, "to") || from, note: [text(f, "reason"), text(f, "note")].filter(Boolean).join(": "), repeat: text(f, "repeat"), until: text(f, "until") });
  redirect(`/admin/abwesenheit?m=${count ? "saved" : "invalid"}`);
}

export async function settingsAction(f: FormData) {
  await requireAction();
  const windows: Windows = {};
  for (let day = 0; day <= 6; day++) {
    for (let i = 0; i < MAX_WINDOWS_PER_DAY; i++) {
      const from = text(f, `from-${day}-${i}`);
      const to = text(f, `to-${day}-${i}`);
      if (from || to) (windows[day] ??= []).push([from, to]);
    }
  }
  const ok = writeSettings(getDb(), { windows, pause: [text(f, "pause-from"), text(f, "pause-to")], bufferMinutes: Number(text(f, "buffer")), holdMinutes: Number(text(f, "hold")) });
  redirect(`/admin/einstellungen?m=${ok ? "saved" : "invalid"}`);
}

export async function passwordAction(f: FormData) {
  const user = await requireAction();
  const problem = passwordProblem(text(f, "password"), text(f, "repeat"));
  if (problem) redirect(`/admin/einstellungen?m=${problem}`);
  const ok = await changePassword(user.id, text(f, "current"), text(f, "password"), (await sessionToken()) ?? "");
  redirect(`/admin/einstellungen?m=${ok ? "password_saved" : "password_wrong"}`);
}

export async function emailAction(f: FormData) {
  const user = await requireAction();
  const result = await requestEmailChange(user.id, text(f, "current"), text(f, "email"));
  redirect(`/admin/einstellungen?m=email_${result}`);
}

// Benachrichtigungen je Gerät; vom Browser direkt aufgerufen, Prüfung wie bei allen Aktionen.
export async function pushSubscribeAction(subscription: unknown): Promise<boolean> {
  return saveSubscription((await requireAction()).id, subscription);
}

export async function pushRemoveAction(endpoint: string): Promise<void> {
  removeSubscription((await requireAction()).id, String(endpoint));
}

export async function pushStatusAction(endpoint: string): Promise<boolean> {
  return hasSubscription((await requireAction()).id, String(endpoint));
}
