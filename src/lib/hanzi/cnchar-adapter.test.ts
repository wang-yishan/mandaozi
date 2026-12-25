import { afterEach, beforeEach, describe, expect, it } from "bun:test";

import {
  CncharHanziInfoProvider,
  setCncharDrawResourceBase,
} from "./cnchar-adapter";

const originalFetch = globalThis.fetch;

type FetchCall = { url: string; init?: RequestInit };

let fetchCalls: FetchCall[] = [];
let fetchImpl: (input: string, init?: RequestInit) => Promise<Response>;

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

beforeEach(() => {
  fetchCalls = [];
  setCncharDrawResourceBase("https://example.test/draw/");
  globalThis.fetch = ((input: string, init?: RequestInit) => {
    fetchCalls.push({ url: input, init });
    return fetchImpl(input, init);
  }) as typeof fetch;
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  setCncharDrawResourceBase("https://unpkg.com/cnchar-data@latest/draw/");
});

describe("CncharHanziInfoProvider.getStrokeData", () => {
  const provider = new CncharHanziInfoProvider();

  it("fetches stroke paths for a character and keeps radical indices", async () => {
    fetchImpl = async () =>
      jsonResponse({
        strokes: ["M0 0 L10 10", "M10 0 L0 10"],
        radicalStrokes: [0],
        medians: [],
      });

    const data = await provider.getStrokeData("家");

    expect(data).toEqual({
      strokes: ["M0 0 L10 10", "M10 0 L0 10"],
      radicalStrokes: [0],
    });
    expect(fetchCalls).toHaveLength(1);
    expect(fetchCalls[0]?.url).toBe(
      "https://example.test/draw/%E5%AE%B6.json",
    );
  });

  it("uses only the first character and supports a custom resource base", async () => {
    setCncharDrawResourceBase("/local-draw");
    fetchImpl = async () => jsonResponse({ strokes: ["M1 1"] });

    const data = await provider.getStrokeData("你好");

    expect(data).toEqual({ strokes: ["M1 1"], radicalStrokes: undefined });
    expect(fetchCalls[0]?.url).toBe("/local-draw/%E4%BD%A0.json");
  });

  it("returns empty strokes for empty input without fetching", async () => {
    fetchImpl = async () => {
      throw new Error("should not be called");
    };

    expect(await provider.getStrokeData("")).toEqual({ strokes: [] });
    expect(fetchCalls).toHaveLength(0);
  });

  it("reports HTTP errors with the character and status", async () => {
    fetchImpl = async () => jsonResponse({}, 404);

    await expect(provider.getStrokeData("家")).rejects.toThrow(
      'Failed to load stroke data for "家" (404).',
    );
  });

  it("rejects malformed stroke payloads", async () => {
    fetchImpl = async () => jsonResponse({ strokes: ["M0 0", 42] });

    await expect(provider.getStrokeData("家")).rejects.toThrow(
      'Invalid stroke data for "家".',
    );
  });
});
