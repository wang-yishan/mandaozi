/** Platform-neutral authenticated session identity. */
export type AuthSession = {
  userId: string;
  email?: string | null;
  name?: string | null;
};

/** Port for reading current session (web cookie/session, mobile token store). */
export interface AuthSessionPort {
  getSession(): Promise<AuthSession | null>;
}
