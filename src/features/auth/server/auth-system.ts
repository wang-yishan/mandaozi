/**
 * Global auth kill-switch.
 * Unset / any value except "NONACTIVE" means the auth system is active.
 */
export function isAuthSystemActive() {
  return process.env.AUTH_SYSTEM !== "NONACTIVE";
}
