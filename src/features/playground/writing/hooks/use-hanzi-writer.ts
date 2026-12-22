"use client";

import { buildWriterOptions } from "@mandaozi/shared/playground/writing/options";
import { useCallback, useEffect, useRef, useState } from "react";
import type {
  HanziInfo,
  HanziTestStatusEvent,
  HanziWriterHandle,
} from "@/lib/hanzi";
import { getHanziService } from "@/lib/hanzi";

export type { HanziWriterMode } from "@mandaozi/shared/playground/writing/options";

import type { HanziWriterMode } from "@mandaozi/shared/playground/writing/options";

export type HanziWriterStatus = "idle" | "loading" | "ready" | "error";

type UseHanziWriterArgs = {
  char: string | null;
  mode: HanziWriterMode;
};

type UseHanziWriterResult = {
  containerRef: React.RefObject<HTMLDivElement | null>;
  status: HanziWriterStatus;
  error: string | null;
  info: HanziInfo | null;
  testStatus: HanziTestStatusEvent | null;
  play: () => void;
  pause: () => void;
  resume: () => void;
  nextStroke: (onComplete?: () => void) => void;
  restart: () => void;
};

export function useHanziWriter({
  char,
  mode,
}: UseHanziWriterArgs): UseHanziWriterResult {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<HanziWriterHandle | null>(null);
  const [status, setStatus] = useState<HanziWriterStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<HanziInfo | null>(null);
  const [testStatus, setTestStatus] = useState<HanziTestStatusEvent | null>(
    null,
  );
  const [runId, setRunId] = useState(0);

  const restart = useCallback(() => {
    setRunId((value) => value + 1);
  }, []);

  useEffect(() => {
    // runId is an intentional trigger to recreate the writer (restart action).
    void runId;
    if (!char) {
      setStatus("idle");
      setError(null);
      setInfo(null);
      setTestStatus(null);
      return;
    }

    let cancelled = false;
    const container = containerRef.current;
    if (!container) {
      setStatus("error");
      setError("Canvas container is not ready.");
      return;
    }

    setStatus("loading");
    setError(null);
    setTestStatus(null);

    const service = getHanziService();

    void (async () => {
      try {
        const [nextInfo, writer] = await Promise.all([
          service.describe(char),
          service.write(
            container,
            char,
            buildWriterOptions(mode, (event) => {
              if (!cancelled) {
                setTestStatus(event);
              }
            }),
          ),
        ]);

        if (cancelled) {
          writer.destroy();
          return;
        }

        handleRef.current = writer;
        setInfo(nextInfo);
        setStatus("ready");
      } catch (cause) {
        if (cancelled) return;
        setStatus("error");
        setError(
          cause instanceof Error
            ? cause.message
            : "Failed to load the Hanzi writer.",
        );
      }
    })();

    return () => {
      cancelled = true;
      const handle = handleRef.current;
      handleRef.current = null;
      if (handle) {
        handle.destroy();
      }
    };
  }, [char, mode, runId]);

  const play = useCallback(() => {
    handleRef.current?.startAnimation();
  }, []);

  const pause = useCallback(() => {
    handleRef.current?.pauseAnimation();
  }, []);

  const resume = useCallback(() => {
    handleRef.current?.resumeAnimation();
  }, []);

  const nextStroke = useCallback((onComplete?: () => void) => {
    const cb = typeof onComplete === "function" ? onComplete : undefined;
    handleRef.current?.nextStroke(cb);
  }, []);

  return {
    containerRef,
    status,
    error,
    info,
    testStatus,
    play,
    pause,
    resume,
    nextStroke,
    restart,
  };
}
