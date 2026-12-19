import type { JsonValue } from "@mandaozi/shared/types";

/** Transport-agnostic API error shape. */
export type ApiError = {
  code: string;
  message: string;
  details?: JsonValue;
};

/** Standard API envelope for future web/mobile clients. */
export type ApiEnvelope<T> =
  | { ok: true; data: T }
  | { ok: false; error: ApiError };
