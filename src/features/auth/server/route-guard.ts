import { type NextRequest, NextResponse } from "next/server";
import {
  BETTER_AUTH_SESSION_COOKIE,
  BETTER_AUTH_SESSION_COOKIE_SECURE,
  PUBLIC_PATH_PREFIXES,
} from "../shared/constants";
import { ADMIN_COOKIE_NAME, isAdminCookieValid } from "./admin/crypto";
import { isAuthSystemActive } from "./auth-system";

function isPublicPath(pathname: string) {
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
  const { pathname } = request.nextUrl;

  if (isStaticAssetPath(pathname)) {
    return NextResponse.next();
  }

  const adminCookie = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");
  const isAdminLoginPath = pathname === "/admin/login";

  if (isAdminPath) {
    if (isAdminLoginPath) {
      if (isAdminCookieValid(adminCookie)) {
        return NextResponse.redirect(new URL("/admin", request.url));
      }
      return NextResponse.next();
    }
    if (!isAdminCookieValid(adminCookie)) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    return NextResponse.next();
  }

  if (!isAuthSystemActive()) {
    if (pathname === "/login" || pathname === "/signup") {
      return NextResponse.redirect(new URL("/home", request.url));
    }
    return NextResponse.next();
  }

  const sessionToken =
    request.cookies.get(BETTER_AUTH_SESSION_COOKIE)?.value ??
    request.cookies.get(BETTER_AUTH_SESSION_COOKIE_SECURE)?.value;

  const isPublic = isPublicPath(pathname);
  const hasAdminAccess = isAdminCookieValid(adminCookie);

  if (!sessionToken && !isPublic && !hasAdminAccess) {
    const loginUrl = new URL("/login", request.url);
    const next = `${pathname}${request.nextUrl.search}`;
    if (next && next !== "/home") {
      loginUrl.searchParams.set("next", next);
    }
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}
