import type { ApiEnvelope } from "../contracts";

/**
 * Minimal transport contract for platform clients (web/mobile).
 * Implementations inject fetch/transport per platform.
 */
export interface ApiTransport {
  request<TResponse>(input: ApiRequest): Promise<ApiEnvelope<TResponse>>;
}

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type ApiRequest = {
  method: HttpMethod;
  path: string;
  query?: Record<string, string | number | boolean | undefined>;
  headers?: Record<string, string>;
  body?: unknown;
};

export type ApiClientOptions = {
  transport: ApiTransport;
  baseUrl?: string;
};

/** Thin client wrapper; business-specific endpoints can compose on top. */
export function createApiClient(options: ApiClientOptions) {
  return {
    request<TResponse>(input: ApiRequest): Promise<ApiEnvelope<TResponse>> {
      const path = options.baseUrl
        ? `${options.baseUrl.replace(/\/$/, "")}${input.path}`
        : input.path;
      return options.transport.request<TResponse>({ ...input, path });
    },
  };
}
