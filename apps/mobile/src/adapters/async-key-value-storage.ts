import type { KeyValueStoragePort } from "@mandaozi/shared/ports";

export type AsyncStorageLike = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
};

/**
 * RN-ready adapter stub: inject AsyncStorage (or SecureStore-backed wrapper).
 * No direct dependency on @react-native-async-storage/async-storage here.
 */
export function createAsyncKeyValueStorageAdapter(storage: AsyncStorageLike): KeyValueStoragePort {
  return {
    getItem: (key) => storage.getItem(key),
    setItem: (key, value) => storage.setItem(key, value),
    removeItem: (key) => storage.removeItem(key),
  };
}
