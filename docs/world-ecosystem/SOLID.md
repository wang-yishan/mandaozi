# SOLID Mapping — World Ecosystem

| Principle | Rule in Worlds Ecosystem | Concrete implementation (current) |
|-----------|--------------------------|-------------------------------------|
| **S — Single Responsibility** | Each module has one reason to change. | `server/cms-to-player.ts` maps shape only; `utils/world-progression.ts` derives status/unlock/normalize only; `db/repositories/world-progress.repo.ts` persists/reads events only; `server/progress-actions.ts` handles auth + delegation only; `server/application/record-world-event.ts` owns event business rules. |
| **O — Open/Closed** | Add new content source or rule without rewriting consumers. | New source = implement `WorldContentReader` (`server/ports.ts`) and wire in `server/world-data.ts`. New unlock requirement = extend `WorldRequirement` type + evaluator in `utils/world-progression.ts` (no UI change). |
| **L — Liskov Substitution** | Any `WorldContentReader` / `WorldProgressStore` can replace another. | DB and mock readers return the same DTO shapes (`World/Quest/QuestActivity/Npc`). Use-cases depend on port contracts, not concrete classes. |
| **I — Interface Segregation** | Consumers depend only on what they use. | Read vs write ports are separate (`WorldContentReader` vs `WorldProgressStore`). Read functions accept optional reader for testing; UI receives only needed DTOs. |
| **D — Dependency Inversion** | High-level logic depends on abstractions, not Drizzle/mock globals. | `recordWorldEvent` depends on ports; `world-progression.ts` requires explicit `worlds` (no `MOCK_WORLDS` default); `server/world-data.ts` is the composition root that wires `dbWorldContentReader`. |

## Anti-Patterns (Enforced)

- Do not import `@/db/*` from UI components/hooks.
- Do not import `MOCK_*` from UI or pages.
- Do not put unlock/status business rules in Server Actions or React components.
- Do not make progression functions depend on mock defaults; pass `worlds` explicitly.
- Do not store per-user progress inside global CMS content tables.