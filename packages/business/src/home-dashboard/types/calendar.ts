export interface LearningDay {
  /** Calendar day in YYYY-MM-DD format. */
  date: string;
  xp: number;
  targetXp: number;
  missions: string[];
}

export interface LearningCalendarCell {
  date: string;
  day: number;
  xp: number;
  targetXp: number;
  fillPercent: number;
  isToday: boolean;
  isFuture: boolean;
  goalReached: boolean;
}

export interface LearningCalendarSummary {
  totalXp: number;
  activeDays: number;
  goalReachedDays: number;
}
