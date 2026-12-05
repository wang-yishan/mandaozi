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
      const adminLoginUrl = new URL("/admin/login", request.url);
      return NextResponse.redirect(adminLoginUrl);
    }
    return NextResponse.next();
  }

  if (!isAuthSystemActive()) {
    if (pathname === "/login" || pathname === "/signup") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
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
  const hasAdminAccess = isAdminCookieValid(adminCookie);

  if (!sessionToken && !hasBearerToken && !isPublic && !hasAdminAccess) {
    const loginUrl = new URL("/login", request.url);
    const next = `${pathname}${request.nextUrl.search}`;
    if (next && next !== "/dashboard" && next !== "/dashboard") {
      loginUrl.searchParams.set("next", next);
    }
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}
