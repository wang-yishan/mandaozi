import type { KeyValueStoragePort } from "./storage";

/** In-memory KeyValueStoragePort for tests and temporary composition roots. */
export function createMemoryStorageAdapter(
  initial: Record<string, string> = {},
): KeyValueStoragePort {
  const store = new Map<string, string>(Object.entries(initial));

  return {
    async getItem(key: string): Promise<string | null> {
      return store.has(key) ? (store.get(key) ?? null) : null;
    },
    async setItem(key: string, value: string): Promise<void> {
      store.set(key, value);
    },
    async removeItem(key: string): Promise<void> {
      store.delete(key);
    },
  };
}
