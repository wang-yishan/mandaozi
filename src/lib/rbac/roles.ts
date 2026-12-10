/**
 * RBAC role contract.
 *
 * Pure TypeScript (no Next.js / React / DB imports) so it can be reused by
 * web, server, and future mobile clients.
 */

export type UserRole = "user" | "instructor" | "admin" | "owner";

export const ROLES: readonly UserRole[] = [
  "user",
  "instructor",
  "admin",
  "owner",
] as const;

/**
 * Ascending privilege hierarchy.
 * Higher number = more privilege.
 */
export const ROLE_HIERARCHY: Readonly<Record<UserRole, number>> = {
  user: 0,
  instructor: 1,
  admin: 2,
  owner: 3,
};

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}

/**
 * Normalize an unknown role value to a known UserRole.
 * Unknown/null values fall back to "user" (least privilege) for safety.
 */
export function normalizeUserRole(value: unknown): UserRole {
  return isUserRole(value) ? value : "user";
}

export function roleGte(
  role: UserRole | null | undefined,
  minRole: UserRole,
): boolean {
  if (!role) return false;
  const current = ROLE_HIERARCHY[role];
  const required = ROLE_HIERARCHY[minRole];
  if (current === undefined || required === undefined) return false;
  return current >= required;
}

export function roleLte(
  role: UserRole | null | undefined,
  maxRole: UserRole,
): boolean {
  if (!role) return false;
  const current = ROLE_HIERARCHY[role];
  const limit = ROLE_HIERARCHY[maxRole];
  if (current === undefined || limit === undefined) return false;
  return current <= limit;
}

export function isAdminOrOwner(role: UserRole | null | undefined): boolean {
  return role === "admin" || role === "owner";
}

export function isInstructorOrAbove(
  role: UserRole | null | undefined,
): boolean {
  return roleGte(role, "instructor");
}
