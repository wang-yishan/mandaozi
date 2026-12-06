import type { LessonResult } from "../types";

export const LESSON_CORRECT_XP = 20;
export const LESSON_MATCH_XP = 10;
export const LESSON_COMPLETION_BONUS_XP = 40;
export const WORLD_LESSON_FINAL_STEP = 4;
export const WORLD_LESSON_COMPLETION_KEY = "Xièxie";

export const WORLD_MATCH_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ["谢谢", "Thank you"],
  ["你好", "Hello"],
  ["水", "Water"],
];

export interface WorldLessonSessionState {
  lessonStep: number;
  lessonPick: string | null;
  lessonResult: LessonResult;
  lessonXp: number;
  lessonCorrect: number;
  lessonMatched: string[];
  lessonMatchPick: string | null;
}

export interface WorldLessonProgressState {
  xp: number;
  lessonsCompleted: number;
  completedLessons: string[];
}

export function createInitialWorldLessonSession(): WorldLessonSessionState {
  return {
    lessonStep: 0,
    lessonPick: null,
    lessonResult: null,
    lessonXp: 0,
    lessonCorrect: 0,
    lessonMatched: [],
    lessonMatchPick: null,
  };
}

export function answerWorldLesson(
  state: Pick<
    WorldLessonSessionState,
    "lessonResult" | "lessonXp" | "lessonCorrect"
  >,
  pick: string,
  correct: string,
): Partial<WorldLessonSessionState> | null {
  if (state.lessonResult) return null;
  if (pick === correct) {
    return {
      lessonPick: pick,
      lessonResult: "correct",
      lessonXp: state.lessonXp + LESSON_CORRECT_XP,
      lessonCorrect: state.lessonCorrect + 1,
    };
  }
  return { lessonPick: pick, lessonResult: "wrong" };
}

export function pickWorldMatch(
  state: Pick<
    WorldLessonSessionState,
    "lessonMatched" | "lessonMatchPick" | "lessonXp" | "lessonCorrect"
  >,
  item: string,
): Partial<WorldLessonSessionState> | null {
  if (state.lessonMatched.includes(item)) return null;
  if (!state.lessonMatchPick) return { lessonMatchPick: item };
  if (state.lessonMatchPick === item) return null;

  const first = state.lessonMatchPick;
  const isPair = WORLD_MATCH_PAIRS.some(
    (pair) => pair.includes(first) && pair.includes(item),
  );

  if (!isPair) {
    return { lessonMatchPick: null };
  }

  const matched = [...state.lessonMatched, first, item];
  const done = matched.length >= WORLD_MATCH_PAIRS.length * 2;
  return {
    lessonMatched: matched,
    lessonMatchPick: null,
    lessonXp: state.lessonXp + LESSON_MATCH_XP,
    ...(done
      ? {
          lessonResult: "correct" as const,
          lessonCorrect: state.lessonCorrect + 1,
        }
      : {}),
  };
}

export function advanceWorldLessonStep(
  state: WorldLessonSessionState & WorldLessonProgressState,
):
  | (Partial<WorldLessonSessionState> & Partial<WorldLessonProgressState>)
  | WorldLessonSessionState {
  if (state.lessonStep < WORLD_LESSON_FINAL_STEP) {
    return {
      lessonStep: state.lessonStep + 1,
      lessonPick: null,
      lessonResult: null,
      lessonMatched: [],
      lessonMatchPick: null,
    };
  }

  const earned = state.lessonXp + LESSON_COMPLETION_BONUS_XP;
  const completedLessons = state.completedLessons.includes(
    WORLD_LESSON_COMPLETION_KEY,
  )
    ? state.completedLessons
    : [...state.completedLessons, WORLD_LESSON_COMPLETION_KEY];

  return {
    xp: state.xp + earned,
    lessonsCompleted: state.lessonsCompleted + 1,
    completedLessons,
  };
}

export function addCompletedWorldLessonRef(
  completedLessons: string[],
  ref: string,
): string[] {
  if (completedLessons.includes(ref)) return completedLessons;
  return [...completedLessons, ref];
}
