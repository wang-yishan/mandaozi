import type { AuthSessionPort, ClockPort, HttpClientPort, IdGeneratorPort, KeyValueStoragePort } from "@mandaozi/shared/ports";
import { createMemoryStorageAdapter, createRandomIdGenerator, systemClock } from "@mandaozi/shared/ports";

import { createAuthSessionStub, createMobileFetchHttpClient } from "../adapters";

/**
 * Mobile composition root (scaffold).
 * Real implementations will be injected per platform (Expo SecureStore/AsyncStorage/fetch/auth).
 */
export type MobilePorts = {
  authSession: AuthSessionPort;
  storage: KeyValueStoragePort;
  clock: ClockPort;
  ids: IdGeneratorPort;
  http: HttpClientPort;
};

export function createDefaultMobilePorts(partial: Pick<MobilePorts, "authSession" | "storage" | "http">): MobilePorts {
  return {
    clock: systemClock,
    ids: createRandomIdGenerator(),
    ...partial,
  };
}

/** Stub wiring for local dev/scaffold; replace adapters as platform features land. */
export function createMobileStubPorts(): MobilePorts {
  return createDefaultMobilePorts({
    authSession: createAuthSessionStub(),
    storage: createMemoryStorageAdapter(),
    http: createMobileFetchHttpClient(),
  });
}
