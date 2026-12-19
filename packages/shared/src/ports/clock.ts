/** Platform-neutral clock port (inject for deterministic tests). */
export interface ClockPort {
  now(): Date;
}

export const systemClock: ClockPort = {
  now: () => new Date(),
};
