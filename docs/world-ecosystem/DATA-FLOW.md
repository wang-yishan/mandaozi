# Data Flow — World Ecosystem

## Read Flow (global content + per-user state)

1. `DbWorldContentReader` loads published CMS aggregates via `world-cms.repo.ts`.
2. `cms-to-player.ts` maps CMS aggregates to player DTOs (`World/Quest/Npc/QuestActivity`).
3. `server/world-data.ts` exposes read functions (`getPlayerWorlds`, `getPlayerQuestById`, ...).
4. `server/world-access.ts` loads content + user progress (`cms_world_player_events` → `WorldPrototypeProgress`).
5. `utils/world-progression.ts` `normalizeWorldProgress(..., worlds)` derives canonical status.
6. UI renders DTO + derived status; UI never queries DB directly.

## Write Flow (progress events)

1. Client calls server action `recordWorldEventAction(input)`.
2. Action authenticates user (session).
3. Action delegates to `recordWorldEvent()` use-case with ports:
   - `WorldContentReader` (validate world/location/quest ownership)
   - `WorldProgressStore` (load progress, dedupe, append event)
4. Use-case validates access (`isWorldAccessible`) and entity ownership, dedupes completion events, then records `cms_world_player_events`.
5. UI refresh/revalidate reflects new derived progress.

## Notes

- Database remains the source of truth for persisted events/progress.
- Realtime updates (if added later) must not replace persistence.