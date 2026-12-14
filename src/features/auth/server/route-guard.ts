import { type NextRequest, NextResponse } from "next/server";
import {
  BETTER_AUTH_SESSION_COOKIE,
  BETTER_AUTH_SESSION_COOKIE_SECURE,
  PUBLIC_PATH_PREFIXES,
} from "../shared/constants";
import { isAuthSystemActive } from "./auth-system";
import { routing } from "@/i18n/routing";

const LOCALES = routing.locales;

function stripLocalePrefix(pathname: string): { locale: string | null; pathname: string } {
  for (const locale of LOCALES) {
    if (pathname === `/${locale}`) return { locale, pathname: "/" };
    if (pathname.startsWith(`/${locale}/`)) {
      return { locale, pathname: pathname.slice(locale.length + 1) || "/" };
    }
  }
  return { locale: null, pathname };
}

function withLocale(locale: string | null, pathname: string): string {
  if (!locale) return pathname;
  return pathname === "/" ? `/${locale}` : `/${locale}${pathname}`;
}

function isPublicPath(pathname: string) {
  // Root landing page is public.
  if (pathname === "/") return true;
  // "Home" URL alias — treated as public and redirected to the landing page.
  if (pathname === "/home" || pathname.startsWith("/home/")) return true;
  // Legacy static marketing pages.
  if (pathname === "/overview" || pathname.startsWith("/overview/")) return true;
  if (pathname === "/madara" || pathname.startsWith("/madara/")) return true;
  return PUBLIC_PATH_PREFIXES.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

function isStaticAssetPath(pathname: string) {
  return (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/public") ||
    /\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map)$/.test(pathname)
  );
}

export function handleAuthProxy(request: NextRequest) {
  const rawPathname = request.nextUrl.pathname;

  if (isStaticAssetPath(rawPathname)) {
    return NextResponse.next();
  }

  // Locale prefix is stripped for checks but preserved for redirects.
  const { locale, pathname } = stripLocalePrefix(rawPathname);

  // /home is a public alias for the landing page.
  if (pathname === "/home" || pathname.startsWith("/home/")) {
    return NextResponse.redirect(new URL(withLocale(locale, "/"), request.url));
  }

  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");
  const isAdminLoginPath = pathname === "/admin/login";

  if (isAdminPath) {
    if (isAdminLoginPath) {
      return NextResponse.next();
    }
    // Admin area requires a Better Auth session (cookie or JWT/bearer token).
    const sessionToken =
      request.cookies.get(BETTER_AUTH_SESSION_COOKIE)?.value ??
      request.cookies.get(BETTER_AUTH_SESSION_COOKIE_SECURE)?.value;
    const authHeader = request.headers.get("authorization");
    const hasBearerToken =
      typeof authHeader === "string" &&
      authHeader.toLowerCase().startsWith("bearer ") &&
      authHeader.slice(7).trim().length > 0;
    if (!sessionToken && !hasBearerToken) {
      const adminLoginUrl = new URL(withLocale(locale, "/admin/login"), request.url);
      return NextResponse.redirect(adminLoginUrl);
    }
    return NextResponse.next();
  }

  if (!isAuthSystemActive()) {
    if (pathname === "/login" || pathname === "/signup") {
      return NextResponse.redirect(
        new URL(withLocale(locale, "/dashboard"), request.url),
      );
    }
    return NextResponse.next();
  }

  const sessionToken =
    request.cookies.get(BETTER_AUTH_SESSION_COOKIE)?.value ??
    request.cookies.get(BETTER_AUTH_SESSION_COOKIE_SECURE)?.value;
  const authHeader = request.headers.get("authorization");
  const hasBearerToken =
    typeof authHeader === "string" &&
    authHeader.toLowerCase().startsWith("bearer ") &&
    authHeader.slice(7).trim().length > 0;

  const isPublic = isPublicPath(pathname);

  if (!sessionToken && !hasBearerToken && !isPublic) {
    const loginUrl = new URL(withLocale(locale, "/login"), request.url);
    const next = `${rawPathname}${request.nextUrl.search}`;
    if (next && !next.endsWith("/dashboard")) {
      loginUrl.searchParams.set("next", next);
    }
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}
