import { afterEach, describe, expect, it } from "bun:test";

import { createFetchHttpClient } from "./fetch-http-client";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe("createFetchHttpClient", () => {
  it("sends JSON body and parses JSON response", async () => {
    let seen: RequestInit | undefined;
    globalThis.fetch = (async (_input: string | URL | Request, init?: RequestInit) => {
      seen = init;
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }) as typeof fetch;

    const client = createFetchHttpClient({ "x-default": "1" });
    const result = await client.request<{ ok: boolean }>({
      url: "https://example.test/api",
      method: "POST",
      body: { hello: "world" },
      headers: { "x-custom": "2" },
    });

    expect(result.ok).toBe(true);
    expect(result.data).toEqual({ ok: true });
    expect(seen?.method).toBe("POST");
    expect(seen?.body).toBe(JSON.stringify({ hello: "world" }));

    const headers = seen?.headers as Record<string, string>;
    expect(headers["content-type"]).toBe("application/json");
    expect(headers["x-default"]).toBe("1");
    expect(headers["x-custom"]).toBe("2");
  });
});
