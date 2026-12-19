import type { MembershipRole } from "../types";

export function canManageCommunity(
  role: MembershipRole | null | undefined,
): boolean {
  return role === "owner" || role === "admin";
}
