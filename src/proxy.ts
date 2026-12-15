import { NextResponse, type NextRequest } from "next/server";
import { CURRENCY_COOKIE, CURRENCY_COOKIE_AGE, nextCurrencyValue } from "@/lib/currency-cookie";
import { cookieName, verifyToken } from "@/server/session-token";

/*
 * Runs before pages:
 *  - /admin: no valid session cookie, no admin page (except sign-in). Pages and actions check
 *    again on their own; this only stops requests early.
 *  - everything else: the visitor's currency from where they are (CAD in Canada, USD elsewhere and
 *    when the host doesn't say), kept in a cookie. Their own choice on the "Shipping to" switch
 *    always wins (lib/currency-cookie.ts).
 */

/** The host's location header: Vercel, Cloudflare (often in front of cPanel), or a generic one. */
const countryOf = (req: NextRequest) =>
  req.headers.get("x-vercel-ip-country") ?? req.headers.get("cf-ipcountry") ?? req.headers.get("x-country-code");

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (pathname === "/admin/login") return NextResponse.next();
    if (verifyToken(req.cookies.get(cookieName())?.value)) return NextResponse.next();
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  const res = NextResponse.next();
  const currency = nextCurrencyValue(req.cookies.get(CURRENCY_COOKIE)?.value, countryOf(req));
  if (currency) {
    res.cookies.set(CURRENCY_COOKIE, currency, {
      path: "/",
      maxAge: CURRENCY_COOKIE_AGE,
      sameSite: "lax",
      secure: req.nextUrl.protocol === "https:",
    });
  }
  return res;
}

export const config = {
  // pages only: not the API, Next's own files or static files (anything with a dot)
  matcher: ["/admin", "/admin/:path*", "/((?!api|_next|.*\\..*).*)"],
};
