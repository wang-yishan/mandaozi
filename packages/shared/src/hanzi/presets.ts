import type { HanziDrawOptions } from "./types";

/**
 * Ready-to-use draw option presets.
 *
 * These keep drawing configuration out of UI components (SRP) and give callers a
 * consistent baseline they can spread/override.
 */

const baseStyle = {
  length: 220,
  padding: 16,
  showOutline: true,
  showCharacter: true,
  strokeColor: "#1f2937",
  outlineColor: "#d1d5db",
  radicalColor: "#0f766e",
} as const;

const baseLine = {
  lineStraight: true,
  lineCross: true,
  lineWidth: 1,
  lineColor: "#e5e7eb",
  lineDash: true,
  border: true,
  borderWidth: 1,
  borderColor: "#d1d5db",
  borderDash: false,
} as const;

/** Static character display. */
export function normal(overrides: HanziDrawOptions = {}): HanziDrawOptions {
  return {
    mode: "normal",
    clear: true,
    ...overrides,
    style: { ...baseStyle, ...overrides.style },
    line: { ...baseLine, ...overrides.line },
  };
}

/** Animated stroke-by-stroke drawing. */
export function animation(overrides: HanziDrawOptions = {}): HanziDrawOptions {
  return {
    mode: "animation",
    clear: true,
    ...overrides,
    style: { ...baseStyle, ...overrides.style },
    line: { ...baseLine, ...overrides.line },
    animation: {
      strokeAnimationSpeed: 1,
      delayBetweenStrokes: 800,
      delayBetweenLoops: 1200,
      autoAnimate: true,
      stepByStep: true,
      loopAnimate: false,
      showCharacter: false,
      ...overrides.animation,
    },
  };
}

/** Step-by-step stroke highlighting (manual advance). */
export function stroke(overrides: HanziDrawOptions = {}): HanziDrawOptions {
  return {
    mode: "stroke",
    clear: true,
    ...overrides,
    style: { ...baseStyle, showCharacter: true, ...overrides.style },
    line: { ...baseLine, ...overrides.line },
  };
}

/** Quiz/practice mode: user draws, engine checks correctness. */
export function test(overrides: HanziDrawOptions = {}): HanziDrawOptions {
  return {
    mode: "test",
    clear: true,
    ...overrides,
    style: { ...baseStyle, showCharacter: false, ...overrides.style },
    line: { ...baseLine, ...overrides.line },
    test: {
      strokeHighlightSpeed: 20,
      highlightColor: "#93c5fd",
      drawingColor: "#1f2937",
      drawingWidth: 12,
      showHintAfterMisses: 2,
      highlightOnComplete: true,
      ...overrides.test,
    },
  };
}

/** Convenience namespace for consumers who prefer `presets.animation()`. */
export const presets = {
  normal,
  animation,
  stroke,
  test,
} as const;
