import { createHash, createHmac } from "node:crypto";
import { ADMIN_SESSION_SCOPE } from "../../shared/constants";

export { ADMIN_COOKIE_NAME } from "../../shared/constants";

function getAdminSecret() {
  return (
    process.env.BETTER_AUTH_SECRET ||
    process.env.AUTH_SECRET ||
    "mandaozi-dev-admin-secret"
  );
}

export function hashAdminPassword(password: string) {
  return createHash("sha256").update(password).digest("hex");
}

function signAdminId(adminId: string) {
  return createHmac("sha256", getAdminSecret())
    .update(`${ADMIN_SESSION_SCOPE}:${adminId}`)
    .digest("hex");
}

export function getAdminSessionToken(adminId: string) {
  return `${adminId}.${signAdminId(adminId)}`;
}

export function getAdminIdFromSessionCookie(value: string | undefined) {
  if (!value) return null;
  const idx = value.lastIndexOf(".");
  if (idx <= 0) return null;
  const adminId = value.slice(0, idx);
  const sig = value.slice(idx + 1);
  if (!adminId || !sig) return null;
  if (signAdminId(adminId) !== sig) return null;
  return adminId;
}

export function isAdminCookieValid(value: string | undefined) {
  return getAdminIdFromSessionCookie(value) !== null;
}
