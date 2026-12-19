import { describe, expect, it } from "bun:test";

import { createWebPlatformPorts } from "./composition";

describe("createWebPlatformPorts", () => {
  it("creates default web ports", () => {
    const ports = createWebPlatformPorts();

    expect(typeof ports.clock.now).toBe("function");
    expect(typeof ports.ids.next).toBe("function");
    expect(typeof ports.storage.getItem).toBe("function");
    expect(typeof ports.http.request).toBe("function");
  });
});
