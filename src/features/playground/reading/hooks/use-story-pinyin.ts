"use client";

import { useCallback, useEffect, useState } from "react";

import { getHanziService } from "@/lib/hanzi";
import {
  buildReadingAnnotationIndex,
  type ReadingLineAnnotation,
} from "@mandaozi/shared/playground/reading/pinyin";

import type { ReadingDialogLine } from "../types";

type Status = "idle" | "loading" | "ready" | "error";

export function useStoryPinyin(lines: ReadingDialogLine[], active: boolean) {
  const [annotationByLine, setAnnotationByLine] = useState<
    Map<string, ReadingLineAnnotation>
  >(() => new Map());
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => {
    setAttempt((value) => value + 1);
  }, []);

  useEffect(() => {
    void attempt;
    if (!active || lines.length === 0) {
      setAnnotationByLine(new Map());
      setStatus("idle");
      setError(null);
      return;
    }

    let cancelled = false;
    setStatus("loading");
    setError(null);

    void (async () => {
      try {
        const index = await buildReadingAnnotationIndex(lines, getHanziService());
        if (cancelled) return;
        setAnnotationByLine(index);
        setStatus("ready");
      } catch (cause) {
        if (cancelled) return;
        setStatus("error");
        setError(
          cause instanceof Error
            ? cause.message
            : "Failed to load reading annotations.",
        );
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [active, attempt, lines]);

  const pinyinByLine = new Map(
    Array.from(annotationByLine.entries()).map(([id, value]) => [id, value.pinyin]),
  );

  return { annotationByLine, pinyinByLine, status, error, retry };
}

