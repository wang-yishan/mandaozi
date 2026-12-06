# Port Contracts — World Ecosystem

## `WorldContentReader` (global published content)

```ts
interface WorldContentReader {
  listPublishedWorlds(): Promise<World[]>;
  getWorldById(worldId: string): Promise<World | undefined>;
  getQuestById(questId: string): Promise<Quest | undefined>;
  getQuestsByLocationId(locationId: string): Promise<Quest[]>;
  getActivitiesByQuestId(questId: string): Promise<QuestActivity[]>;
  getNpcById(npcId: string): Promise<Npc | undefined>;
}
```

Implementations: DB (`DbWorldContentReader`), Mock (`MockWorldContentReader`).

## `WorldProgressStore` (per-user progress/events)

```ts
interface WorldProgressStore {
  getProgress(userId: string): Promise<WorldPrototypeProgress>;
  hasEvent(input: { userId; eventType; worldId?; questId?; activityId? }): Promise<boolean>;
  recordEvent(input: { id; userId; worldId; locationId?; questId?; activityId?; eventType; score?; exp?; payload? }): Promise<void>;
}
```

## Rules

- Content readers return **global published content** only.
- Progress stores are **per-user** only.
- No port method accepts/returns DB row types; DTOs live in `src/modules/world/types/*`.