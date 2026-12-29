/**
 * Single source of truth for auth OTP policy (email + phone/WhatsApp/SMS).
 * Keep delivery copy (email template / SMS text) in sync with these values.
 */
export const AUTH_OTP_LENGTH = 6;
export const AUTH_OTP_TTL_SECONDS = 5 * 60;
export const AUTH_OTP_TTL_MINUTES = AUTH_OTP_TTL_SECONDS / 60;
export const AUTH_OTP_ALLOWED_ATTEMPTS = 3;
