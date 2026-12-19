import { createRandomIdGenerator, systemClock } from "@mandaozi/shared/ports";

import { createFetchHttpClient } from "./fetch-http-client";
import { createLocalStorageAdapter } from "./local-storage-adapter";

export type WebPlatformPorts = {
  clock: typeof systemClock;
  ids: ReturnType<typeof createRandomIdGenerator>;
  storage: ReturnType<typeof createLocalStorageAdapter>;
  http: ReturnType<typeof createFetchHttpClient>;
};

/** Default web composition root for platform-neutral ports. */
export function createWebPlatformPorts(): WebPlatformPorts {
  return {
    clock: systemClock,
    ids: createRandomIdGenerator(),
    storage: createLocalStorageAdapter(),
    http: createFetchHttpClient(),
  };
}
