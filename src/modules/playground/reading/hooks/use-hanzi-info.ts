"use client";

import { useCallback, useEffect, useState } from "react";
import type { HanziInfo } from "@/lib/hanzi";
import { getHanziService } from "@/lib/hanzi";

type Status = "idle" | "loading" | "ready" | "error";

export function useHanziInfo(
  char: string | null,
  initialInfo?: HanziInfo | null,
) {
  const [status, setStatus] = useState<Status>("idle");
  const [info, setInfo] = useState<HanziInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => {
    setAttempt((value) => value + 1);
  }, []);

  useEffect(() => {
    void attempt;
    if (!char) {
      setStatus("idle");
      setInfo(null);
      setError(null);
      return;
    }

    // Use prefetched info if it matches.
    if (initialInfo && initialInfo.char === char) {
      setStatus("ready");
      setInfo(initialInfo);
      setError(null);
      return;
    }

    let cancelled = false;
    setStatus("loading");
    setError(null);

    void (async () => {
      try {
        const nextInfo = await getHanziService().describe(char);
        if (cancelled) return;
        setInfo(nextInfo);
        setStatus("ready");
      } catch (cause) {
        if (cancelled) return;
        setStatus("error");
        setError(
          cause instanceof Error
            ? cause.message
            : "Failed to load character info.",
        );
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [char, initialInfo, attempt]);

  return { status, info, error, retry };
}
