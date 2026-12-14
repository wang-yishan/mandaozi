"use client";

import { useEffect, useState } from "react";
import type { HanziInfo } from "@/lib/hanzi";
import { getHanziService } from "@/lib/hanzi";

export function useHanziInfos(chars: string[], active: boolean) {
  const [infos, setInfos] = useState<Map<string, HanziInfo> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!active || chars.length === 0) {
      setInfos(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(null);

    void (async () => {
      try {
        const results = await getHanziService().describeMany(chars.join(""));
        if (cancelled) return;
        const nextMap = new Map<string, HanziInfo>();
        for (const item of results) {
          if (item.char) nextMap.set(item.char, item);
        }
        setInfos(nextMap);
      } catch (cause) {
        if (cancelled) return;
        setError(
          cause instanceof Error ? cause.message : "Failed to load characters.",
        );
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [active, chars]);

  return { infos, isLoading, error };
}
