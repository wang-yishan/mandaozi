import type { KeyValueStoragePort } from "@mandaozi/shared/ports";

/** Web adapter for KeyValueStoragePort backed by window.localStorage. */
export function createLocalStorageAdapter(): KeyValueStoragePort {
  return {
    async getItem(key: string): Promise<string | null> {
      if (typeof window === "undefined") return null;
      return window.localStorage.getItem(key);
    },
    async setItem(key: string, value: string): Promise<void> {
      if (typeof window === "undefined") return;
      window.localStorage.setItem(key, value);
    },
    async removeItem(key: string): Promise<void> {
      if (typeof window === "undefined") return;
      window.localStorage.removeItem(key);
    },
  };
}
