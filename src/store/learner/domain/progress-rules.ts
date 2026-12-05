export const DAILY_TASK_TARGET = 5;
export const DAILY_REWARD_XP = 50;

export function toggleFavorite(
  favorites: readonly string[],
  hanzi: string,
): string[] {
  return favorites.includes(hanzi)
    ? favorites.filter((item) => item !== hanzi)
    : [...favorites, hanzi];
}

export function toggleTaskProgress(
  state: { tasksDone: readonly string[]; xp: number },
  taskId: string,
  xpReward: number,
): { tasksDone: string[]; xp: number } {
  const isDone = state.tasksDone.includes(taskId);
  if (isDone) {
    return {
      tasksDone: state.tasksDone.filter((id) => id !== taskId),
      xp: Math.max(0, state.xp - xpReward),
    };
  }
  return {
    tasksDone: [...state.tasksDone, taskId],
    xp: state.xp + xpReward,
  };
}

export function canClaimDailyReward(state: {
  claimedDailyReward: boolean;
  tasksDone: readonly string[];
}): boolean {
  return !state.claimedDailyReward && state.tasksDone.length >= DAILY_TASK_TARGET;
}

export function claimDailyReward(state: {
  claimedDailyReward: boolean;
  tasksDone: readonly string[];
  xp: number;
}): { claimedDailyReward: boolean; xp: number } | null {
  if (!canClaimDailyReward(state)) return null;
  return {
    claimedDailyReward: true,
    xp: state.xp + DAILY_REWARD_XP,
  };
}

export function addXp(currentXp: number, amount: number): number {
  return currentXp + amount;
}
