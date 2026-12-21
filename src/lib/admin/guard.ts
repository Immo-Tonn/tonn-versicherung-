// Welche Seiten des internen Bereichs ohne Anmeldung erreichbar sind (genutzt von src/proxy.ts; die eigentliche Prüfung macht jede Seite und Aktion selbst).
export const SESSION_COOKIE = "tonn_admin";
export const LOGIN_PATH = "/admin/login";
const PUBLIC = [LOGIN_PATH, "/admin/passwort-vergessen", "/admin/passwort-neu", "/admin/registrieren", "/admin/passwort-festlegen", "/admin/email-bestaetigen"];

export const loginRedirect = (pathname: string, hasSessionCookie: boolean): string | null => {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path !== "/admin" && !path.startsWith("/admin/")) return null;
  return hasSessionCookie || PUBLIC.includes(path) ? null : LOGIN_PATH;
};

/**
 * Ob das Sitzungs-Cookie „Secure“ sein muss. Immer, außer bei lokaler Entwicklung über http (localhost, 127.0.0.1, ::1):
 * Safari speichert Secure-Cookies auf http://localhost nicht, dann würde die Anmeldung scheinbar gelingen und sofort wieder abgemeldet.
 * Eine echte Domain (auch hinter einem Proxy mit X-Forwarded-Proto) bleibt immer Secure.
 */
export const cookieSecure = (host: string | null | undefined, forwardedProto: string | null | undefined): boolean => {
  const local = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test((host ?? "").trim());
  const https = (forwardedProto ?? "").split(",")[0].trim().toLowerCase() === "https";
  return !local || https;
};
