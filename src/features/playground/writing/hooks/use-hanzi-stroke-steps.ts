"use client";

import type {
  HanziStrokeStepModel,
  HanziStrokeStepOptions,
} from "@mandaozi/shared/hanzi/stroke-steps";
import { useEffect, useState } from "react";
import { getHanziService } from "@/lib/hanzi";

export type HanziStrokeStepsStatus = "idle" | "loading" | "ready" | "error";

type UseHanziStrokeStepsResult = {
  status: HanziStrokeStepsStatus;
  models: HanziStrokeStepModel[];
  error: string | null;
};

/** Load cumulative stroke-step geometry for a single character. */
export function useHanziStrokeSteps(
  char: string | null,
  options: HanziStrokeStepOptions = {},
): UseHanziStrokeStepsResult {
  const {
    length,
    padding,
    strokeColor,
    currentColor,
    outlineColor,
    radicalColor,
    showOutline,
    showGrid,
  } = options;
  const [status, setStatus] = useState<HanziStrokeStepsStatus>("idle");
  const [models, setModels] = useState<HanziStrokeStepModel[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!char) {
      setStatus("idle");
      setModels([]);
      setError(null);
      return;
    }

    let cancelled = false;
    setStatus("loading");
    setError(null);

    void (async () => {
      try {
        const next = await getHanziService().strokeSteps(char, {
          length,
          padding,
          strokeColor,
          currentColor,
          outlineColor,
          radicalColor,
          showOutline,
          showGrid,
        });
        if (cancelled) return;
        setModels(next);
        setStatus("ready");
      } catch (cause) {
        if (cancelled) return;
        setError(
          cause instanceof Error
            ? cause.message
            : "Failed to load the Hanzi stroke steps.",
        );
        setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    char,
    length,
    padding,
    strokeColor,
    currentColor,
    outlineColor,
    radicalColor,
    showOutline,
    showGrid,
  ]);

  return { status, models, error };
}
