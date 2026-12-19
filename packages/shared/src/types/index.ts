/** Shared platform-neutral type primitives. */

export type Brand<T, B extends string> = T & { readonly __brand: B };

/** JSON-safe value for portable DTOs/events. */
export type JsonValue =
  | string
  | number
  | boolean
  | null
  | { [key: string]: JsonValue }
  | JsonValue[];

export * from "./pagination";
export * from "./result";
