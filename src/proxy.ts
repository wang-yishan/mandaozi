import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";
import { handleAuthProxy } from "@/features/auth/server/route-guard";

/**
 * Next.js 16 proxy entrypoint (single gatekeeper).
 * 1) next-intl handles locale detection / redirect for page routes.
 * 2) Auth guard enforces public/protected/admin rules (locale-aware).
 */
const handleI18nRouting = createMiddleware(routing);

function isApiPath(pathname: string) {
  return pathname === "/api" || pathname.startsWith("/api/");
}

function isStaticAssetPath(pathname: string) {
  return (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    /\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map|txt|xml)$/.test(pathname)
  );
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // API and static assets: no locale routing.
  if (isApiPath(pathname) || isStaticAssetPath(pathname)) {
    // Still enforce auth for non-public API? API routes handle their own auth
    // but we keep the previous behavior (pass-through for /api/auth is public).
    if (isApiPath(pathname)) {
      return handleAuthProxy(request);
    }
    return NextResponse.next();
  }

  // Locale negotiation / redirect (e.g. /login -> /id/login).
  const intlResponse = handleI18nRouting(request);

  // If next-intl decided to redirect, honor it.
  const location = intlResponse.headers.get("location");
  if (location) {
    return intlResponse;
  }

  // Otherwise run auth guard on the (possibly locale-prefixed) request.
  const authResponse = handleAuthProxy(request);
  const authLocation = authResponse.headers.get("location");
  if (authLocation) {
    return authResponse;
  }

  // Preserve next-intl headers (e.g. x-next-intl-locale) on the pass-through.
  return intlResponse;
}

export const config = {
  // Exclude api, _next, and static files from middleware matching where possible.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
