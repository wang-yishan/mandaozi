import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { isFeatureAllowed, type FeatureId } from "@/lib/rbac/features";
import {
  isUserRole,
  normalizeUserRole,
  roleGte,
  type UserRole,
} from "@/lib/rbac/roles";
import { isAuthSystemActive } from "./auth-system";
import { getServerSession } from "./session";

export type RbacSession = NonNullable<
  Awaited<ReturnType<typeof getServerSession>>
>;

export type RbacContext = {
  session: RbacSession;
  role: UserRole;
};

function getRoleFromSessionUser(session: RbacSession): UserRole | null {
  const role = (session.user as { role?: unknown } | undefined)?.role;
  return isUserRole(role) ? role : null;
}

async function getRoleFromDb(userId: string): Promise<UserRole | null> {
  try {
    const row = await db
      .select({ role: users.role })
      .from(users)
      .where(eq(users.id, userId))
      .get();
    return isUserRole(row?.role) ? row.role : null;
  } catch {
    return null;
  }
}

/**
 * Resolve the effective role for the current authenticated user.
 * Prefers the role carried in the Better Auth session; falls back to DB lookup
 * for legacy sessions that predate the `role` additionalField.
 */
export async function getCurrentUserRole(): Promise<UserRole | null> {
  const session = await getServerSession();
  if (!session?.user?.id) return null;

  const sessionRole = getRoleFromSessionUser(session);
  if (sessionRole) return sessionRole;

  const dbRole = await getRoleFromDb(session.user.id);
  return dbRole ?? normalizeUserRole(null);
}

export async function getCurrentRbacContext(): Promise<RbacContext | null> {
  const session = await getServerSession();
  if (!session?.user?.id) return null;

  const sessionRole = getRoleFromSessionUser(session);
  const role = sessionRole ?? (await getRoleFromDb(session.user.id)) ?? "user";

  return { session, role };
}

function forbidden(): never {
  throw new Error("FORBIDDEN");
}

function redirectToLogin(next?: string): never {
  const target = next ? `/login?next=${encodeURIComponent(next)}` : "/login";
  redirect(target);
}

/**
 * Server guard for pages/actions that require a minimum role.
 * - No session: redirects to login (or throws when auth system is inactive but session missing).
 * - Insufficient role: throws FORBIDDEN.
 */
export async function requireRole(
  minRole: UserRole,
  options?: { next?: string },
): Promise<RbacContext> {
  const ctx = await getCurrentRbacContext();

  if (!ctx) {
    if (!isAuthSystemActive()) {
      // Preserve existing "auth off" behavior: no redirect, but no session.
      forbidden();
    }
    redirectToLogin(options?.next);
  }

  if (!roleGte(ctx.role, minRole)) {
    forbidden();
  }

  return ctx;
}

/**
 * Server guard for feature access.
 * Default policy is allow-all (see lib/rbac/features). This becomes restrictive
 * only when per-role overrides are configured.
 */
export async function requireFeature(
  featureId: FeatureId,
  options?: { next?: string; minRole?: UserRole },
): Promise<RbacContext> {
  const ctx = await getCurrentRbacContext();

  if (!ctx) {
    if (!isAuthSystemActive()) {
      forbidden();
    }
    redirectToLogin(options?.next);
  }

  if (options?.minRole && !roleGte(ctx.role, options.minRole)) {
    forbidden();
  }

  if (!isFeatureAllowed(ctx.role, featureId)) {
    forbidden();
  }

  return ctx;
}
