/** Minimal async key-value storage port (web localStorage / RN AsyncStorage). */
export interface KeyValueStoragePort {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}
