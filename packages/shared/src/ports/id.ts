/** Platform-neutral ID generator port. */
export interface IdGeneratorPort {
  next(prefix?: string): string;
}

export function createRandomIdGenerator(
  random: () => number = Math.random,
): IdGeneratorPort {
  return {
    next(prefix?: string): string {
      const value = random().toString(36).slice(2, 10);
      return prefix ? `${prefix}_${value}` : value;
    },
  };
}
