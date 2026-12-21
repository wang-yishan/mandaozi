import type { KeyValueStoragePort } from "@mandaozi/shared";

export function createMemoryStorage(): KeyValueStoragePort {
  const map = new Map<string, string>();
  return {
    async getItem(key) {
      return map.has(key) ? (map.get(key) ?? null) : null;
    },
    async setItem(key, value) {
      map.set(key, value);
    },
    async removeItem(key) {
      map.delete(key);
    },
  };
}

const memoryFallback = createMemoryStorage();

export function getBrowserStorage(): KeyValueStoragePort {
  if (typeof window !== "undefined") {
    try {
      const ls = window.localStorage;
      const probe = "__mdz_probe__";
      ls.setItem(probe, "1");
      ls.removeItem(probe);
      return {
        async getItem(key) {
          return ls.getItem(key);
        },
        async setItem(key, value) {
          ls.setItem(key, value);
        },
        async removeItem(key) {
          ls.removeItem(key);
        },
      };
    } catch {
      return memoryFallback;
    }
  }
  return memoryFallback;
}

export async function loadJson<T>(
  storage: KeyValueStoragePort,
  key: string,
  fallback: T,
): Promise<T> {
  const raw = await storage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function saveJson(
  storage: KeyValueStoragePort,
  key: string,
  value: unknown,
): Promise<void> {
  try {
    await storage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota / unavailable storage
  }
}
