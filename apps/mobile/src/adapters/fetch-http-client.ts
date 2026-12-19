import type { HttpClientPort, HttpRequest, HttpResponse } from "@mandaozi/shared/ports";

/** Mobile fetch adapter (same shape as web; RN provides global fetch). */
export function createMobileFetchHttpClient(
  defaultHeaders: Record<string, string> = {},
): HttpClientPort {
  return {
    async request<T = unknown>(request: HttpRequest): Promise<HttpResponse<T>> {
      const hasBody = request.body !== undefined;
      const headers: Record<string, string> = {
        ...(hasBody ? { "content-type": "application/json" } : {}),
        ...defaultHeaders,
        ...(request.headers ?? {}),
      };

      const response = await fetch(request.url, {
        method: request.method ?? "GET",
        headers,
        body: hasBody ? JSON.stringify(request.body) : undefined,
        signal: request.signal,
      });

      const contentType = response.headers.get("content-type") ?? "";
      const data = contentType.includes("application/json")
        ? ((await response.json()) as T)
        : ((await response.text()) as T);

      const responseHeaders: Record<string, string> = {};
      response.headers.forEach((value, key) => {
        responseHeaders[key] = value;
      });

      return { status: response.status, ok: response.ok, data, headers: responseHeaders };
    },
  };
}
