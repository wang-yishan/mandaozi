import { type NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, isAdminCookieValid } from "@/lib/admin-auth";
import { isAuthSystemActive } from "@/lib/auth-system";

const publicPaths = [
  "/login",
  "/signup",
  "/api/auth",
  "/class",
  "/kelas-intensive",
  "/courses",
];

function isPublicPath(pathname: string) {
  return publicPaths.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/public") ||
    pathname.match(/\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map)$/)
  ) {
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
    request.cookies.get("better-auth.session_token")?.value ??
    request.cookies.get("__Secure-better-auth.session_token")?.value;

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

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
