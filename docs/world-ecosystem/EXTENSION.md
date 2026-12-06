# Extending Safely — World Ecosystem

## Add a new content source (e.g., remote/mobile cache)

1. Implement `WorldContentReader` in `server/adapters/*` (or future `infrastructure/adapters/*`).
2. Wire it in `server/world-data.ts` (composition root) or inject into use-cases/tests.
3. Keep DTO shapes identical; do not branch UI by source.

## Add a new unlock rule

1. Extend `WorldRequirement` type in `src/modules/world/types/world.ts`.
2. Add evaluator handling in `utils/world-progression.ts`.
3. Add unit tests for the new requirement.
4. No DB schema change unless the requirement needs new persisted fields.

## Add a new event type

1. Extend `WorldEventType` in `server/ports.ts`.
2. Update use-case validation/dedupe rules in `server/application/record-world-event.ts`.
3. Update any UI actions that emit the new event.