"use client";

import { type QueryClient, useQuery } from "@tanstack/react-query";
import { normalizeUserRole, type UserRole } from "@/lib/rbac/roles";
import { authClient } from "./auth-client";

/**
 * Minimal session shape kept in the TanStack Query cache.
 * Only fields the client actually renders are stored — no full Better Auth
 * session object, no polling.
 */
export type AppSessionUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  phoneNumber: string | null;
  role: UserRole;
};

export type AppSession = { user: AppSessionUser } | null;

export const appSessionQueryKey = ["auth", "session"] as const;

async function fetchAppSession(): Promise<AppSession> {
  const { data } = await authClient.getSession();
  const user = data?.user as
    | {
        id?: string | null;
        name?: string | null;
        email?: string | null;
        image?: string | null;
        phoneNumber?: string | null;
        role?: string | null;
      }
    | undefined;

  if (!user?.id) return null;

  return {
    user: {
      id: user.id,
      name: user.name ?? "",
      email: user.email ?? "",
      image: user.image ?? null,
      phoneNumber: user.phoneNumber ?? null,
      role: normalizeUserRole(user.role),
    },
  };
}

/**
 * Session state sourced from TanStack Query.
 *
 * Intentionally does NOT set `refetchInterval` or `refetchOnWindowFocus`:
 * it follows the global QueryClient defaults (`staleTime: 30s`,
 * `refetchOnWindowFocus: false`). No periodic session checks.
 */
export function useAppSession() {
  return useQuery({
    queryKey: appSessionQueryKey,
    queryFn: fetchAppSession,
  });
}

/** Mark cached session stale and refetch (e.g. after login/signup). */
export function invalidateAppSession(queryClient: QueryClient) {
  return queryClient.invalidateQueries({ queryKey: appSessionQueryKey });
}

/**
 * Cache-only: drop the cached session immediately.
 *
 * This does NOT log the user out. Real logout must be done first via
 * `authClient.signOut()` (revokes the server session + clears the cookie);
 * only then call this to clear the client cache. Never rely on this alone.
 */
export function clearAppSession(queryClient: QueryClient) {
  queryClient.setQueryData(appSessionQueryKey, null);
}
