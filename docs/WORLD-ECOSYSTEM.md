# World Ecosystem — Consumption Logic (SOLID)

This document defines how the Worlds feature consumes data. It complements:
- `docs/ARCHITECTURE.md` (module boundaries)
- `docs/DATABASE.md` (global content vs per-user progress)

## 1. Goal

- **World content is global/shared** for all users (seeded CMS content).
- **Progress is per-user** (`cms_world_player_events` is the source of truth).
- Consumers (pages/components/hooks) must not depend on DB details or mock data directly.

## 2. Layered Design

```text
UI (RSC pages / client components / hooks)
  -> receives view-models / DTOs (World, Quest, Npc, WorldPrototypeProgress)
  -> no direct DB imports, no direct MOCK_* imports

Application (use-cases / server orchestration)
  -> world-access.ts (session + content + progress -> access context)
  -> application/record-world-event.ts (validate + dedupe + record)

Domain (pure, framework-agnostic)
  -> utils/world-progression.ts (unlock/completion/normalization)
  -> utils/progress.ts (status/progress helpers)
  -> server/cms-to-player.ts (CMS aggregate -> player DTO mapping)

Ports (interfaces)
  -> server/ports.ts
     - WorldContentReader (global published content)
     - WorldProgressStore (per-user progress/events)

Infrastructure adapters
  -> server/adapters/db-world-content-reader.ts (Drizzle/CMS repo + cache)
  -> server/adapters/mock-world-content-reader.ts (MOCK_* for tests/fallback)
  -> server/adapters/db-world-progress-store.ts (world-progress repo)

Composition root
  -> server/world-data.ts (selects default content reader; exports read functions)
  -> server/progress-actions.ts (server action: auth + delegates to use-case)
```

## 3. SOLID Mapping

| Principle | Rule in Worlds Ecosystem | Concrete implementation |
|---|---|---|
| **S — Single Responsibility** | Each module has one reason to change. | `cms-to-player.ts` maps shape only; `world-progression.ts` derives status/unlock only; `world-progress.repo.ts` persists/reads events only; `progress-actions.ts` handles auth + delegation only; `record-world-event.ts` owns event business rules. |
| **O — Open/Closed** | Add new content source or rule without rewriting consumers. | New source = implement `WorldContentReader` (e.g. mock/API/mobile cache) and wire in composition root. New requirement rule = extend progression evaluator/registry (no UI change). |
| **L — Liskov Substitution** | Any `WorldContentReader` / `WorldProgressStore` can replace another. | DB and mock readers return the same DTO shapes (`World/Quest/QuestActivity/Npc`). Use-cases depend on port contracts, not concrete classes. |
| **I — Interface Segregation** | Consumers depend only on what they use. | Read and write ports are separate (`WorldContentReader` vs `WorldProgressStore`). Read functions accept optional reader for testing; UI receives only needed DTOs. |
| **D — Dependency Inversion** | High-level logic depends on abstractions, not Drizzle/mock globals. | `record-world-event` depends on ports; `world-progression.ts` requires explicit `worlds` (no `MOCK_WORLDS` default); `world-data.ts` is the composition root that wires `dbWorldContentReader`. |

## 4. Data Flow

### Read flow (global content + per-user state)

1. `DbWorldContentReader` loads published CMS aggregates via `world-cms.repo.ts`.
2. `cms-to-player.ts` maps CMS aggregates to player DTOs (`World/Quest/Npc/QuestActivity`).
3. `world-data.ts` exposes read functions (`getPlayerWorlds`, `getPlayerQuestById`, etc.).
4. `world-access.ts` loads content + user progress (`cms_world_player_events` -> `WorldPrototypeProgress`).
5. `normalizeWorldProgress(..., worlds)` derives canonical world/location/quest availability (per-user).
6. UI renders DTO + derived status; UI never queries DB directly.

### Write flow (progress events)

1. Client calls server action `recordWorldEventAction(input)`.
2. Action authenticates user (session).
3. Action delegates to `recordWorldEvent()` use-case with ports:
   - `WorldContentReader` (validate world/location/quest ownership)
   - `WorldProgressStore` (load progress, dedupe, append event)
4. Use-case validates access (`isWorldAccessible`) and entity ownership, dedupes completion events, then records `cms_world_player_events`.
5. UI refresh/revalidate reflects new derived progress.

## 5. Port Contracts

```ts
// server/ports.ts
interface WorldContentReader {
  listPublishedWorlds(): Promise<World[]>;
  getWorldById(worldId: string): Promise<World | undefined>;
  getQuestById(questId: string): Promise<Quest | undefined>;
  getQuestsByLocationId(locationId: string): Promise<Quest[]>;
  getActivitiesByQuestId(questId: string): Promise<QuestActivity[]>;
  getNpcById(npcId: string): Promise<Npc | undefined>;
}

interface WorldProgressStore {
  getProgress(userId: string): Promise<WorldPrototypeProgress>;
  hasEvent(...): Promise<boolean>;
  recordEvent(...): Promise<void>;
}
```

Rules:
- Content readers return **global published content** only.
- Progress stores are **per-user** only.
- No port method accepts/returns DB row types; DTOs stay in `modules/world/types`.

## 6. Boundaries / Anti-Patterns

- Do not import `@/db/*` from UI components/hooks.
- Do not import `MOCK_WORLDS/QUESTS/NPCS/ACTIVITIES` from UI or pages.
- Do not put unlock/status business rules in Server Actions or React components.
- Do not make progression functions depend on mock defaults; pass `worlds` explicitly.
- Do not store per-user progress inside global CMS content tables.
- Seed/backfill may write CMS content tables only; never write `cms_world_player_events`.

## 7. Testing Strategy

- **Pure unit tests:** `world-progression.ts` and `cms-to-player.ts` with explicit fixtures (no DB).
- **Use-case tests:** `recordWorldEvent()` with fake `WorldContentReader` + fake `WorldProgressStore` (no Next/DB).
- **Contract tests:** same assertions against `DbWorldContentReader` and `MockWorldContentReader` shapes.
- **Integration tests:** seed temp DB -> read via content reader -> normalize progress for two users (same content, different events/status).

## 8. Current Composition (default)

- Content read default: `dbWorldContentReader` (`server/adapters/db-world-content-reader.ts`)
- Progress default: `dbWorldProgressStore` (`server/adapters/db-world-progress-store.ts`)
- Action entry: `recordWorldEventAction` (`server/progress-actions.ts`)
- Global seeded content: Worlds 1–5 CMS rows (see `docs/DATABASE.md`)

## 9. Extending Safely

To add a new content source (e.g. remote/mobile cache):
1. Implement `WorldContentReader`.
2. Wire it in `world-data.ts` (or inject into use-cases/tests).
3. Keep DTO shape identical; do not branch UI by source.

To add a new unlock rule:
1. Extend `WorldRequirement` type.
2. Add evaluator handling in `world-progression.ts`.
3. Add unit tests for the new requirement.
4. No DB schema change unless the requirement needs new persisted fields.
