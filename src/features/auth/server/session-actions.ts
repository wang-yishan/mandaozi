"use server";

import { headers } from "next/headers";
import { getCurrentAdmin } from "./admin/session";
import { auth } from "./config";

/**
 * Enforce admin/user mutual exclusivity for a single browser.
 *
 * Called before a regular user signs in. If the browser currently holds an
 * admin session, that session is revoked so the two roles never share one
 * client session.
 */
export async function revokeAdminSessionForCurrentBrowser() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return { revoked: false as const };
  }

  try {
    await auth.api.signOut({ headers: await headers() });
  } catch {
    // The upcoming user sign-in will replace the session cookie regardless.
  }

  return { revoked: true as const };
}
