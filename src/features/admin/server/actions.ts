"use server";

/**
 * COMPAT SHIM — admin auth logic has moved to the canonical auth module.
 * Source of truth:
 * - src/features/auth/server/admin/actions.ts  (mutations)
 * - src/features/auth/server/admin/session.ts  (session/read)
 * - src/features/auth/server/admin/crypto.ts   (cookie/crypto primitives)
 *
 * Prefer importing from "@/features/auth/server/admin/*" directly.
 */
export {
  adminChangePasswordAction,
  adminLoginAction,
  adminLogoutAction,
} from "@/features/auth/server/admin/actions";
export {
  getAdminAuthState,
  getCurrentAdmin,
} from "@/features/auth/server/admin/session";
