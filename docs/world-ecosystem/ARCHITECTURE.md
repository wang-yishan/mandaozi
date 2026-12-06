# Architecture — World Ecosystem

## Layered Design (Conceptual)

```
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
  -> server/adapters/db-world-content-reader.ts
  -> server/adapters/db-world-progress-store.ts
  -> server/adapters/mock-world-content-reader.ts

Composition root
  -> server/world-data.ts (selects default content reader; exports read functions)
  -> server/progress-actions.ts (server action: auth + delegates to use-case)
```

## Boundaries

- **Domain**: no Next.js, no Drizzle, no `server-only` imports.
- **Application**: depends on ports + domain utilities only.
- **Infrastructure**: implements ports, may import Drizzle, cache, etc.
- **UI**: consumes DTOs from server composition/access layers.

## Notes on Current Layout

The code currently lives under `src/modules/world/server/*`, `src/modules/world/utils/*`, `src/modules/world/types/*`. The canonical tidy group in `PLAN.md` is the target; incremental refactors should preserve behavior and public exports.