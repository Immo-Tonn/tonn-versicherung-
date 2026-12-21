// Verbindung zu Next.js: Sitzungs-Cookie, Prüfung in Seiten und Server-Aktionen.
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { sessionUser } from "./auth.ts";
import { cookieSecure, LOGIN_PATH, SESSION_COOKIE } from "./guard.ts";
import { ADMIN_MARKER } from "./marker.ts";

export const sessionToken = async () => (await cookies()).get(SESSION_COOKIE)?.value;
export const currentUser = cache(async () => sessionUser(await sessionToken()));

/** In jeder geschützten Seite aufrufen. */
export async function requireUser() {
  const user = await currentUser();
  if (!user) redirect(LOGIN_PATH);
  return user;
}

/** Schutz vor fremden Formularen: Herkunft der Anfrage muss diese Website sein (zusätzlich zur Prüfung von Next.js und SameSite=Lax). */
export async function assertSameOrigin() {
  const h = await headers();
  const origin = h.get("origin");
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!origin || !host || new URL(origin).host !== host) throw new Error("Anfrage fremder Herkunft abgelehnt");
}

/** In jeder geschützten Server-Aktion aufrufen. */
export async function requireAction() {
  await assertSameOrigin();
  return requireUser();
}

export async function setSessionCookie(token: string, expires: number) {
  const h = await headers();
  const secure = cookieSecure(h.get("x-forwarded-host") ?? h.get("host"), h.get("x-forwarded-proto"));
  (await cookies()).set(SESSION_COOKIE, token, { httpOnly: true, secure, sameSite: "lax", path: "/", expires: new Date(expires) });
  (await cookies()).set(ADMIN_MARKER, "1", { httpOnly: false, secure, sameSite: "lax", path: "/", expires: new Date(expires) });
}

export async function clearSessionCookie() {
  (await cookies()).delete(SESSION_COOKIE);
  (await cookies()).delete(ADMIN_MARKER);
}

export const requestIp = async () => (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
