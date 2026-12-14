"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { HanziInfo } from "@/lib/hanzi";
import { getHanziService } from "@/lib/hanzi";

import type { HanziVocabItem } from "../../shared/types";
import { buildListeningQuestions } from "../lib/questions";

export type ListeningFeedback = "correct" | "incorrect" | null;

export function useListeningDrill(items: readonly HanziVocabItem[]) {
  const [seed, setSeed] = useState(1);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [infoMap, setInfoMap] = useState<Map<string, HanziInfo>>(new Map());

  const questions = useMemo(
    () => buildListeningQuestions(items, seed),
    [items, seed],
  );

  const total = questions.length;
  const current = index < total ? questions[index] : null;
  const isAnswered = selected !== null;
  const isCorrect = selected !== null && current?.char === selected;
  const feedback: ListeningFeedback =
    selected === null ? null : isCorrect ? "correct" : "incorrect";
  const isComplete = index >= total;

  // Prefetch hanzi info for the pool (warms cache + gives pinyin/meaning details).
  useEffect(() => {
    let cancelled = false;
    const chars = items.map((item) => item.char).join("");
    void (async () => {
      try {
        const results = await getHanziService().describeMany(chars);
        if (cancelled) return;
        const next = new Map<string, HanziInfo>();
        for (const info of results) {
          if (info.char) next.set(info.char, info);
        }
        setInfoMap(next);
      } catch {
        // Non-blocking: drill still works without pinyin details.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [items]);

  const select = useCallback(
    (option: string) => {
      if (!current || selected !== null) return;
      setSelected(option);
      setAnsweredCount((value) => value + 1);
      if (option === current.char) {
        setCorrectCount((value) => value + 1);
      }
    },
    [current, selected],
  );

  const next = useCallback(() => {
    if (!isAnswered) return;
    setIndex((value) => value + 1);
    setSelected(null);
  }, [isAnswered]);

  const newRound = useCallback(() => {
    setSeed((value) => value + 1);
    setIndex(0);
    setSelected(null);
    setCorrectCount(0);
    setAnsweredCount(0);
  }, []);

  const currentInfo = current ? (infoMap.get(current.char) ?? null) : null;

  return {
    questions,
    current,
    currentInfo,
    index,
    total,
    selected,
    isAnswered,
    isCorrect,
    isComplete,
    feedback,
    correctCount,
    answeredCount,
    select,
    next,
    newRound,
  };
}
