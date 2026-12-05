import type { NextRequest } from "next/server";
import { handleAuthProxy } from "@/features/auth/server/route-guard";

/**
 * Next.js 16 proxy entrypoint (single auth gatekeeper).
 * Logic lives in src/features/auth/server/route-guard.ts for auditability.
 */
export function proxy(request: NextRequest) {
  return handleAuthProxy(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
