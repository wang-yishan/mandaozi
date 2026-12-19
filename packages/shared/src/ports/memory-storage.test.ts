import { describe, expect, it } from "bun:test";

import { createMemoryStorageAdapter } from "./memory-storage";

describe("createMemoryStorageAdapter", () => {
  it("stores, reads, and removes values", async () => {
    const storage = createMemoryStorageAdapter({ a: "1" });

    expect(await storage.getItem("a")).toBe("1");
    expect(await storage.getItem("missing")).toBeNull();

    await storage.setItem("b", "2");
    expect(await storage.getItem("b")).toBe("2");

    await storage.removeItem("a");
    expect(await storage.getItem("a")).toBeNull();
  });
});
