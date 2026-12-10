import type {
  LearnerProgress,
  LearnerSettings,
  LearnerUIState,
  QuestUiState,
} from "./types";

export const initialProgress: LearnerProgress = {
  xp: 1240,
  wordsMastered: 128,
  lessonsCompleted: 24,
  streakDays: 12,
  accuracy: 86,
  favorites: ["你好", "谢谢"],
  tasksDone: [],
  claimedDailyReward: false,
  // P3: store stable lesson refs (e.g. /dashboard/world/<categoryId>/lesson); legacy title strings tolerated by readers
  completedLessons: [],
};

export const initialSettings: LearnerSettings = {
  themeMode: "light",
  goal: "Conversation",
  level: "Beginner · HSK 1–2",
  dailyGoal: 10,
  reminders: true,
  sound: true,
  language: "Indonesian / English",
};

export const initialUI: LearnerUIState = {
  onboardingDone: false,
  onboardingStep: 0,

  practiceTab: "Flashcards",
  dictionaryQuery: "",
  dictionaryFilter: "All",
  enrollmentModalOpen: false,
  enrollmentDetailOpen: false,
  intensiveEnrolled: false,
  sidebarCollapsed: false,
  sidebarExpanded: {
    home: true,
    world: true,
    practice: true,
    dictionary: true,
    profile: true,
    roadmaps: true,
  },
  moreMenuLayout: "grid-2",
  toast: null,
  saveStatus: "idle",
  selectedWorldCategoryId: "greetings",
  lessonStep: 0,
  lessonPick: null,
  lessonResult: null,
  lessonXp: 0,
  lessonCorrect: 0,
  lessonMatched: [],
  lessonMatchPick: null,
  roadmapProgressById: {},
  selectedPathRoadmapId: null,
  roadmapChoiceById: {},
};

export const initialQuestUi: QuestUiState = {
  activeNpcId: null,
  npcInteraction: null,
  npcInteractionLoading: false,
  npcInteractionError: null,
  activeUserQuestId: null,
  activeUserQuestProgress: null,
};

export const initialLearnerState = {
  ...initialProgress,
  ...initialSettings,
  ...initialUI,
  ...initialQuestUi,
};
