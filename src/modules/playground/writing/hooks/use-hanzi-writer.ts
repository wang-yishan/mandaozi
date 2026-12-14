"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  HanziDrawOptions,
  HanziInfo,
  HanziTestStatusEvent,
  HanziWriterHandle,
} from "@/lib/hanzi";
import { getHanziService, presets } from "@/lib/hanzi";

export type HanziWriterMode = "animation" | "stroke" | "test";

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
  nextStroke: () => void;
  restart: () => void;
};

function buildOptions(
  mode: HanziWriterMode,
  onTestStatus: (event: HanziTestStatusEvent) => void,
): HanziDrawOptions {
  if (mode === "stroke") {
    return presets.stroke({
      animation: {
        autoAnimate: false,
        stepByStep: true,
        showCharacter: true,
      },
    });
  }

  if (mode === "test") {
    return presets.test({
      test: {
        onTestStatus,
      },
    });
  }

  return presets.animation({
    animation: {
      autoAnimate: true,
      loopAnimate: false,
      showCharacter: false,
    },
  });
}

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
            buildOptions(mode, (event) => {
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

  const nextStroke = useCallback(() => {
    handleRef.current?.nextStroke();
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
