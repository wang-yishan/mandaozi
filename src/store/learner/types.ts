import type { RoadmapChoiceById } from "@/modules/roadmaps/types/roadmap";
import type { PracticeTab } from "@/types/app";

export type SaveStatus = "idle" | "saving" | "saved" | "error";
export type ThemeMode = "light" | "dark" | "system";
export type MoreMenuLayout = "grid-2" | "grid-3" | "grid-4" | "list";
export type ToastVariant = "default" | "success" | "error" | "loading";
export type Goal = "Travel" | "HSK" | "Conversation" | "Culture";
export type Level =
  | "Beginner · HSK 1–2"
  | "Elementary · HSK 3"
  | "Intermediate";

export interface RoadmapProgressState {
  completedNodeIds: string[];
  inProgressNodeId: string | null;
}

export type RoadmapProgressById = Record<string, RoadmapProgressState>;

export interface LearnerProgress {
  xp: number;
  wordsMastered: number;
  lessonsCompleted: number;
  streakDays: number;
  accuracy: number;
  favorites: string[];
  tasksDone: string[];
  claimedDailyReward: boolean;
  completedLessons: string[];
}

export interface LearnerSettings {
  themeMode: ThemeMode;
  goal: Goal;
  level: Level;
  dailyGoal: 5 | 10 | 15;
  reminders: boolean;
  sound: boolean;
  language: "Indonesian / English" | "English / Indonesian";
}

export type LessonResult = "correct" | "wrong" | null;

export interface LearnerUIState {
  onboardingDone: boolean;
  onboardingStep: number;

  practiceTab: PracticeTab;
  dictionaryQuery: string;
  dictionaryFilter: "All" | "HSK1" | "HSK2" | "Favorites";
  enrollmentModalOpen: boolean;
  enrollmentDetailOpen: boolean;
  intensiveEnrolled: boolean;
  sidebarCollapsed: boolean;
  sidebarExpanded: Record<string, boolean>;
  moreMenuLayout: MoreMenuLayout;
  toast: { message: string; variant: ToastVariant } | null;
  saveStatus: SaveStatus;
  selectedWorldCategoryId: string;
  lessonStep: number;
  lessonPick: string | null;
  lessonResult: LessonResult;
  lessonXp: number;
  lessonCorrect: number;
  lessonMatched: string[];
  lessonMatchPick: string | null;
  roadmapProgressById: RoadmapProgressById;
  /** Satu roadmap aktif yang dijalani (Path Selected). */
  selectedPathRoadmapId: string | null;
  /** Pilihan Varian Node per roadmap (pengkondisian arah pembelajaran di Dao). */
  roadmapChoiceById: RoadmapChoiceById;
}

export interface OnboardingActions {
  setOnboardingStep: (step: number) => void;
  completeOnboarding: () => void;
  resetOnboarding: () => void;
}

export interface SettingsActions {
  setGoal: (goal: Goal) => void;
  setLevel: (level: Level) => void;
  setDailyGoal: (minutes: 5 | 10 | 15) => void;
  setReminders: (v: boolean) => void;
  setSound: (v: boolean) => void;
  toggleLanguage: () => void;
  setThemeMode: (mode: ThemeMode) => void;
}

export interface ProgressActions {
  toggleFavorite: (hanzi: string) => void;
  toggleTask: (taskId: string, xp: number) => void;
  claimDailyReward: () => void;
  addXp: (amount: number, reason?: string) => void;
}

export interface PracticeUiActions {
  setPracticeTab: (tab: PracticeTab) => void;
  setDictionaryQuery: (q: string) => void;
  setDictionaryFilter: (f: "All" | "HSK1" | "HSK2" | "Favorites") => void;
  setEnrollmentModalOpen: (open: boolean) => void;
  setEnrollmentDetailOpen: (open: boolean) => void;
  setIntensiveEnrolled: (v: boolean) => void;
  setSidebarCollapsed: (v: boolean) => void;
  toggleSidebar: () => void;
  toggleSidebarGroup: (id: string) => void;
  setSidebarGroupExpanded: (id: string, expanded: boolean) => void;
  setMoreMenuLayout: (layout: MoreMenuLayout) => void;
  showToast: (msg: string, variant?: ToastVariant, durationMs?: number) => void;
  clearToast: () => void;
  markSaving: () => void;
  markSaved: () => void;
  markSaveError: () => void;
}

export interface WorldLessonActions {
  selectWorldCategory: (id: string) => void;
  startWorldLesson: () => void;
  answerWorldLesson: (pick: string, correct: string) => void;
  pickWorldMatch: (item: string) => void;
  nextWorldLessonStep: () => void;
  markWorldLessonCompletedByRef: (ref: string) => void;
}

export interface RoadmapActions {
  setRoadmapInProgress: (roadmapId: string, nodeId: string) => void;
  completeRoadmapNode: (roadmapId: string, nodeId: string) => void;
  setSelectedPathRoadmapId: (roadmapId: string | null) => void;
  setRoadmapNodeChoice: (
    roadmapId: string,
    nodeId: string,
    choiceId: string | null,
  ) => void;
}

export type NpcQuestUserStatus =
  | "locked"
  | "available"
  | "in_progress"
  | "completed"
  | "not_taken";

export interface NpcQuestViewState {
  id: string;
  scenarioId: string;
  type: "main" | "side" | "challenge";
  order: number;
  title: string;
  description: string;
  story: string;
  rewardExp: number;
  objectiveCount: number;
  userStatus: NpcQuestUserStatus;
  userQuestId: string | null;
}

export interface NpcInteractionState {
  npc: {
    id: string;
    worldId: string;
    name: string;
    role: string;
    avatar: string;
    personality: string;
  };
  dialogue: {
    id: string;
    lines: Array<{
      id: string;
      speaker: "npc" | "narrator";
      text: string;
      hanzi?: string;
      pinyin?: string;
      translation?: string;
      audioText?: string;
    }>;
    responses: Array<{
      id: string;
      text: string;
      hanzi?: string;
      pinyin?: string;
      feedback: string;
      isRecommended?: boolean;
    }>;
  };
  scenario: { id: string; title: string; goal: string } | null;
  quests: { main: NpcQuestViewState[]; side: NpcQuestViewState[] };
}

export interface UserQuestProgressState {
  userQuest: {
    id: string;
    questId: string;
    npcId: string | null;
    status: "locked" | "available" | "in_progress" | "completed";
    startedAt: string | null;
    completedAt: string | null;
    xpAwarded: number;
  };
  objectives: Array<{
    id: string;
    objectiveId: string;
    completed: boolean;
    completedAt: string | null;
  }>;
}

export interface QuestUiState {
  activeNpcId: string | null;
  npcInteraction: NpcInteractionState | null;
  npcInteractionLoading: boolean;
  npcInteractionError: string | null;
  activeUserQuestId: string | null;
  activeUserQuestProgress: UserQuestProgressState | null;
}

export interface QuestActions {
  setActiveNpcId: (npcId: string | null) => void;
  setNpcInteractionLoading: (loading: boolean) => void;
  setNpcInteractionError: (error: string | null) => void;
  setNpcInteraction: (interaction: NpcInteractionState | null) => void;
  setActiveUserQuestProgress: (progress: UserQuestProgressState | null) => void;
  markQuestAcceptedLocal: (questId: string, userQuestId: string) => void;
  markObjectiveCompletedLocal: (objectiveId: string) => void;
  markActiveQuestCompletedLocal: (xpAwarded: number) => void;
  clearNpcInteraction: () => void;
}

export interface LearnerState
  extends LearnerProgress,
    LearnerSettings,
    LearnerUIState,
    QuestUiState,
    OnboardingActions,
    SettingsActions,
    ProgressActions,
    PracticeUiActions,
    WorldLessonActions,
    RoadmapActions,
    QuestActions {}

export type LearnerPersistedStateShape = Pick<
  LearnerState,
  | "xp"
  | "wordsMastered"
  | "lessonsCompleted"
  | "streakDays"
  | "accuracy"
  | "favorites"
  | "tasksDone"
  | "claimedDailyReward"
  | "completedLessons"
  | "themeMode"
  | "goal"
  | "level"
  | "dailyGoal"
  | "reminders"
  | "sound"
  | "language"
  | "onboardingDone"
  | "intensiveEnrolled"
  | "sidebarCollapsed"
  | "moreMenuLayout"
  | "roadmapProgressById"
  | "selectedPathRoadmapId"
  | "roadmapChoiceById"
>;
