import { describe, expect, it } from "bun:test";

import { buildWriterOptions } from "./options";

describe("writing options builder", () => {
  it("builds animation mode by default", () => {
    const opts = buildWriterOptions("animation", () => {});
    expect(opts.mode).toBe("animation");
    expect(opts.animation?.autoAnimate).toBe(true);
  });

  it("builds stroke mode as manual step-by-step", () => {
    const opts = buildWriterOptions("stroke", () => {});
    expect(opts.mode).toBe("stroke");
    expect(opts.animation?.stepByStep).toBe(true);
    expect(opts.animation?.autoAnimate).toBe(false);
  });

  it("builds test mode with callback", () => {
    const cb = () => {};
    const opts = buildWriterOptions("test", cb);
    expect(opts.mode).toBe("test");
    expect(opts.test?.onTestStatus).toBe(cb);
  });

  it("passes animation completion callback in animation mode", () => {
    const onComplete = () => {};
    const opts = buildWriterOptions("animation", () => {}, onComplete);
    expect(opts.animation?.animateComplete).toBe(onComplete);
  });
});
