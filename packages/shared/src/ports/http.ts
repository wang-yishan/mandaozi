export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type HttpRequest = {
  url: string;
  method?: HttpMethod;
  headers?: Record<string, string>;
  body?: unknown;
  signal?: AbortSignal;
};

export type HttpResponse<T = unknown> = {
  status: number;
  ok: boolean;
  data: T;
  headers: Record<string, string>;
};

/** Transport port so API clients can run on web and React Native. */
export interface HttpClientPort {
  request<T = unknown>(request: HttpRequest): Promise<HttpResponse<T>>;
}
