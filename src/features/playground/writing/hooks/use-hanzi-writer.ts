"use client";

import { buildWriterOptions } from "@mandaozi/shared/playground/writing/options";
import { useCallback, useEffect, useRef, useState } from "react";
import type {
  HanziDrawOptions,
  HanziInfo,
  HanziTestStatusEvent,
  HanziWriterHandle,
} from "@/lib/hanzi";
import { getHanziService } from "@/lib/hanzi";

export type { HanziWriterMode } from "@mandaozi/shared/playground/writing/options";

import type { HanziWriterMode } from "@mandaozi/shared/playground/writing/options";

export type HanziWriterStatus = "idle" | "loading" | "ready" | "error";

type UseHanziWriterArgs = {
  /** Single character or multi-character text to render in one container. */
  char: string | null;
  mode: HanziWriterMode;
  /** Called when an auto animation completes for the current writer. */
  onAnimationComplete?: () => void;
  /** Optional style overrides (e.g. smaller canvas). */
  style?: HanziDrawOptions["style"];
};

type UseHanziWriterResult = {
  containerRef: React.RefObject<HTMLDivElement | null>;
  status: HanziWriterStatus;
  error: string | null;
  /** Info for the character (single) or a combined summary (multi-character). */
  info: HanziInfo | null;
  /** Per-character infos when rendering multi-character text. */
  infos: HanziInfo[];
  testStatus: HanziTestStatusEvent | null;
  play: () => void;
  pause: () => void;
  resume: () => void;
  nextStroke: (onComplete?: () => void) => void;
  restart: () => void;
};

function combineInfos(infos: HanziInfo[], text: string): HanziInfo {
  const chars = Array.from(text);
  if (chars.length <= 1) {
    return (
      infos[0] ?? {
        char: text,
        pinyin: "",
        zhuyin: "",
        strokeCount: 0,
        strokeOrder: [],
      }
    );
  }
  return {
    char: text,
    pinyin: infos
      .map((i) => i.pinyin)
      .filter(Boolean)
      .join(" "),
    zhuyin: infos
      .map((i) => i.zhuyin)
      .filter(Boolean)
      .join(" "),
    strokeCount: infos.reduce((sum, i) => sum + (i.strokeCount || 0), 0),
    strokeOrder: infos.flatMap((i) => i.strokeOrder),
  };
}

export function useHanziWriter({
  char,
  mode,
  onAnimationComplete,
  style,
}: UseHanziWriterArgs): UseHanziWriterResult {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<HanziWriterHandle | null>(null);
  const onAnimationCompleteRef = useRef(onAnimationComplete);
  onAnimationCompleteRef.current = onAnimationComplete;
  const [status, setStatus] = useState<HanziWriterStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<HanziInfo | null>(null);
  const [infos, setInfos] = useState<HanziInfo[]>([]);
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
      setInfos([]);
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
    const chars = Array.from(char);
    const isMulti = chars.length > 1;

    void (async () => {
      try {
        const options = buildWriterOptions(
          mode,
          (event) => {
            if (!cancelled) {
              setTestStatus(event);
            }
          },
          () => {
            if (!cancelled) {
              onAnimationCompleteRef.current?.();
            }
          },
          style,
        );
        const [nextInfos, writer] = await Promise.all([
          service.describeMany(char),
          isMulti
            ? service.writeText(container, char, options)
            : service.write(container, char, options),
        ]);

        if (cancelled) {
          writer.destroy();
          return;
        }

        handleRef.current = writer;
        setInfos(nextInfos);
        setInfo(combineInfos(nextInfos, char));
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
  }, [char, mode, runId, style]);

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
    infos,
    testStatus,
    play,
    pause,
    resume,
    nextStroke,
    restart,
  };
}
