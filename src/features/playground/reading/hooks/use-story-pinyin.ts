"use client";

import { useCallback, useEffect, useState } from "react";

import { getHanziService } from "@/lib/hanzi";
import {
  buildPinyinIndex,
  hasPrecomputedPinyin,
} from "@mandaozi/shared/playground/reading/pinyin";

import type { ReadingDialogLine } from "../types";

type Status = "idle" | "loading" | "ready" | "error";

export function useStoryPinyin(lines: ReadingDialogLine[], active: boolean) {
  const [pinyinByLine, setPinyinByLine] = useState<Map<string, string[]>>(
    () => new Map(),
  );
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => {
    setAttempt((value) => value + 1);
  }, []);

  useEffect(() => {
    void attempt;
    if (!active || lines.length === 0) {
      setPinyinByLine(new Map());
      setStatus("idle");
      setError(null);
      return;
    }

    // Lines that ship with pinyin (songs) are used directly.
    if (hasPrecomputedPinyin(lines)) {
      setPinyinByLine(
        new Map(lines.map((line) => [line.id, line.pinyin ?? []])),
      );
      setStatus("ready");
      setError(null);
      return;
    }

    let cancelled = false;
    setStatus("loading");
    setError(null);

    void (async () => {
      try {
        const index = await buildPinyinIndex(lines, getHanziService());
        if (cancelled) return;
        setPinyinByLine(index);
        setStatus("ready");
      } catch (cause) {
        if (cancelled) return;
        setStatus("error");
        setError(
          cause instanceof Error
            ? cause.message
            : "Failed to load pinyin for the story.",
        );
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [active, attempt, lines]);

  return { pinyinByLine, status, error, retry };
}
