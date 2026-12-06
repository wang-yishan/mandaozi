export type ActivityKind =
  | "hanzi_recognition"
  | "vocabulary_matching"
  | "listening_comprehension"
  | "sentence_arrangement"
  | "dialogue_practice";

export type ActivityState = "idle" | "correct" | "wrong" | "completed";

interface ActivityBase {
  id: string;
  questId: string;
  objectiveId: string;
  kind: ActivityKind;
  title: string;
  prompt: string;
  xp: number;
  feedbackCorrect: string;
  feedbackWrong: string;
}

export interface HanziRecognitionActivity extends ActivityBase {
  kind: "hanzi_recognition";
  payload: {
    targetHanzi: string;
    pinyin: string;
    meaning: string;
    options: Array<{ id: string; hanzi: string; label: string }>;
    correctOptionId: string;
  };
}

export interface VocabularyMatchingActivity extends ActivityBase {
  kind: "vocabulary_matching";
  payload: {
    pairs: Array<{ id: string; left: string; right: string }>;
  };
}

export interface ListeningComprehensionActivity extends ActivityBase {
  kind: "listening_comprehension";
  payload: {
    audioText: string;
    audioLabel: string;
    options: Array<{ id: string; label: string }>;
    correctOptionId: string;
    transcript?: string;
  };
}

export interface SentenceArrangementActivity extends ActivityBase {
  kind: "sentence_arrangement";
  payload: {
    tokens: string[];
    correctOrder: string[];
    translation: string;
  };
}

export interface DialoguePracticeActivity extends ActivityBase {
  kind: "dialogue_practice";
  payload: {
    npcName: string;
    npcAvatar: string;
    npcLine: string;
    npcLineHanzi?: string;
    npcLinePinyin?: string;
    options: Array<{
      id: string;
      text: string;
      hanzi?: string;
      pinyin?: string;
      isCorrect: boolean;
      responseFeedback: string;
    }>;
  };
}

export type QuestActivity =
  | HanziRecognitionActivity
  | VocabularyMatchingActivity
  | ListeningComprehensionActivity
  | SentenceArrangementActivity
  | DialoguePracticeActivity;
