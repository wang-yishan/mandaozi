import type { AuthSession, AuthSessionPort } from "@mandaozi/shared/ports";

/** Mobile stub: wire to real token/session storage when auth is implemented. */
export function createAuthSessionStub(
  getSession: () => Promise<AuthSession | null> = async () => null,
): AuthSessionPort {
  return { getSession };
}
