import { presets } from "../../hanzi/presets";
import type { HanziDrawOptions, HanziTestStatusEvent } from "../../hanzi/types";

export type HanziWriterMode = "animation" | "stroke" | "test";

export function buildWriterOptions(
  mode: HanziWriterMode,
  onTestStatus: (event: HanziTestStatusEvent) => void,
  onAnimationComplete?: () => void,
  style?: HanziDrawOptions["style"],
): HanziDrawOptions {
  if (mode === "stroke") {
    return presets.stroke({
      animation: {
        autoAnimate: false,
        stepByStep: true,
        showCharacter: true,
      },
      ...(style ? { style } : {}),
    });
  }

  if (mode === "test") {
    return presets.test({
      test: {
        onTestStatus,
      },
      ...(style ? { style } : {}),
    });
  }

  return presets.animation({
    animation: {
      autoAnimate: true,
      loopAnimate: false,
      showCharacter: false,
      animateComplete: onAnimationComplete,
    },
    ...(style ? { style } : {}),
  });
}
