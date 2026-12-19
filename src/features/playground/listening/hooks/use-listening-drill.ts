"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { HanziInfo } from "@/lib/hanzi";
import { getHanziService } from "@/lib/hanzi";
import {
  advanceQuestion,
  createDrillState,
  getFeedback,
  getScore,
  isAnswered as isAnsweredFn,
  isComplete as isCompleteFn,
  isCorrect as isCorrectFn,
  newRound as newRoundFn,
  selectAnswer,
} from "@mandaozi/shared/playground/listening/drill";
import type { HanziVocabItem } from "../../shared/types";
import { buildListeningQuestions } from "../lib/questions";

export type { ListeningFeedback } from "@mandaozi/shared/playground/listening/drill";

export function useListeningDrill(items: readonly HanziVocabItem[]) {
  const [state, setState] = useState(createDrillState(1));
  const [infoMap, setInfoMap] = useState<Map<string, HanziInfo>>(new Map());

  const questions = useMemo(
    () => buildListeningQuestions(items, state.seed),
    [items, state.seed],
  );

  const total = questions.length;
  const current = state.index < total ? (questions[state.index] ?? null) : null;
  const answered = isAnsweredFn(state);
  const complete = isCompleteFn(state.index, total);
  const feedback = getFeedback(state, current);
  const correct = isCorrectFn(state, current);
  const score = getScore(state);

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
      setState((prev) => selectAnswer(prev, current, option));
    },
    [current],
  );

  const next = useCallback(() => {
    setState((prev) => advanceQuestion(prev));
  }, []);

  const newRound = useCallback(() => {
    setState((prev) => newRoundFn(prev));
  }, []);

  const currentInfo = current ? (infoMap.get(current.char) ?? null) : null;

  return {
    questions,
    current,
    currentInfo,
    index: state.index,
    total,
    selected: state.selected,
    isAnswered: answered,
    isCorrect: correct,
    isComplete: complete,
    feedback,
    correctCount: score.correctCount,
    answeredCount: score.answeredCount,
    select,
    next,
    newRound,
  };
}
