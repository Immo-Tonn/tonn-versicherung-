// Interner Bereich (/admin): ohne Sitzungs-Cookie zur Anmeldung leiten und nie indexieren oder zwischenspeichern.
// Das ist nur die erste Schranke; jede Seite und jede Aktion prüft die Sitzung selbst gegen die Datenbank.
import { NextResponse, type NextRequest } from "next/server";
import { loginRedirect, SESSION_COOKIE } from "@/lib/admin/guard";

export function proxy(request: NextRequest) {
  const target = loginRedirect(request.nextUrl.pathname, request.cookies.has(SESSION_COOKIE));
  const response = target ? NextResponse.redirect(new URL(target, request.url), 303) : NextResponse.next();
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  response.headers.set("X-Frame-Options", "DENY");
  return response;
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
