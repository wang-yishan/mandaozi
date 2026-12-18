import { describe, expect, it } from "bun:test";

import { animation, normal, presets, stroke, test } from "./presets";

describe("hanzi draw presets", () => {
  it("creates a normal preset with expected mode", () => {
    const options = normal();
    expect(options.mode).toBe("normal");
    expect(options.clear).toBe(true);
    expect(options.style?.showOutline).toBe(true);
  });

  it("creates an animation preset with animation defaults", () => {
    const options = animation();
    expect(options.mode).toBe("animation");
    expect(options.animation?.autoAnimate).toBe(true);
    expect(options.animation?.stepByStep).toBe(true);
  });

  it("creates a stroke preset", () => {
    const options = stroke();
    expect(options.mode).toBe("stroke");
  });

  it("creates a test preset with quiz defaults", () => {
    const options = test();
    expect(options.mode).toBe("test");
    expect(options.style?.showCharacter).toBe(false);
    expect(options.test?.showHintAfterMisses).toBe(2);
  });

  it("allows overrides while preserving the selected mode", () => {
    const options = animation({
      mode: "animation",
      style: { length: 300 },
      animation: { loopAnimate: true },
    });

    expect(options.style?.length).toBe(300);
    expect(options.style?.strokeColor).toBe("#1f2937");
    expect(options.animation?.loopAnimate).toBe(true);
    expect(options.animation?.autoAnimate).toBe(true);
  });

  it("exposes a presets namespace", () => {
    expect(presets.normal).toBe(normal);
    expect(presets.animation).toBe(animation);
    expect(presets.stroke).toBe(stroke);
    expect(presets.test).toBe(test);
  });
});
