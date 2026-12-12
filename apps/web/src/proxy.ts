import { NextResponse, type NextRequest } from "next/server";
import { safeNextPath } from "@/lib/safe-redirect";
import { updateSession } from "@/lib/supabase/proxy";

const AUTH_PAGES = new Set(["/login", "/signup", "/reset"]);
const PROTECTED_PREFIXES = ["/dashboard", "/applications", "/board"];

export async function proxy(request: NextRequest) {
  const { response, claims } = await updateSession(request);
  const { pathname, search } = request.nextUrl;
  const isAuthenticated = claims !== null;

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (!isAuthenticated && isProtected) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set(
      "next",
      safeNextPath(`${pathname}${search}`, "/dashboard"),
    );
    return redirectWithCookies(url, response);
  }

  if (isAuthenticated && AUTH_PAGES.has(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = "";
    return redirectWithCookies(url, response);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};

function redirectWithCookies(url: URL, source: NextResponse): NextResponse {
  const redirect = NextResponse.redirect(url);

  source.cookies.getAll().forEach((cookie) => {
    redirect.cookies.set(cookie);
  });

  const cacheControl = source.headers.get("Cache-Control");
  if (cacheControl) {
    redirect.headers.set("Cache-Control", cacheControl);
  }

  return redirect;
}
