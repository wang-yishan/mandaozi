export function isAuthSystemActive() {
  // Unset/anything except NONACTIVE means active.
  return process.env.AUTH_SYSTEM !== "NONACTIVE";
}
