import type { UserRole } from "./roles";

/**
 * Feature IDs that can be toggled per role.
 *
 * NOTE: This is scaffolding for a future admin settings page.
 * Default policy is ALLOW for all roles. Per-role overrides are applied only
 * when explicitly set (e.g. loaded from DB/config in a future phase).
 */
export type FeatureId =
  | "roadmaps:builder"
  | "dictionary:manage"
  | "world:manage"
  | "class:manage"
  | "quiz:manage"
  | "notes:manage";

export const FEATURE_IDS: readonly FeatureId[] = [
  "roadmaps:builder",
  "dictionary:manage",
  "world:manage",
  "class:manage",
  "quiz:manage",
  "notes:manage",
] as const;

/** Default: all features allowed for all roles. */
export const DEFAULT_FEATURE_ALLOWED: Readonly<Record<FeatureId, boolean>> = {
  "roadmaps:builder": true,
  "dictionary:manage": true,
  "world:manage": true,
  "class:manage": true,
  "quiz:manage": true,
  "notes:manage": true,
};

export type RoleFeatureOverrides = Partial<
  Record<UserRole, Partial<Record<FeatureId, boolean>>>
>;

/**
 * In-memory overrides. Empty by default (all allowed).
 * Future admin toggle page will populate/persist these per role.
 */
export const ROLE_FEATURE_OVERRIDES: RoleFeatureOverrides = {};

export function isFeatureAllowed(
  role: UserRole | null | undefined,
  featureId: FeatureId,
  overrides: RoleFeatureOverrides = ROLE_FEATURE_OVERRIDES,
): boolean {
  if (!role) return false;
  const roleOverrides = overrides[role];
  const override = roleOverrides?.[featureId];
  if (typeof override === "boolean") return override;
  return DEFAULT_FEATURE_ALLOWED[featureId] ?? true;
}

export function getEffectiveFeatureAccess(
  role: UserRole,
  overrides: RoleFeatureOverrides = ROLE_FEATURE_OVERRIDES,
): Record<FeatureId, boolean> {
  const result = {} as Record<FeatureId, boolean>;
  for (const featureId of FEATURE_IDS) {
    result[featureId] = isFeatureAllowed(role, featureId, overrides);
  }
  return result;
}
