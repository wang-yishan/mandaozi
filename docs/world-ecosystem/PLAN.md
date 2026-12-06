# World Ecosystem — Plan Index (Tidy Group)

This folder is the **single structured docs group** for the World Ecosystem plan and references.

## Start here (authoritative)
- **Final plan (single source of truth):** [`FINAL-PLAN.md`](./FINAL-PLAN.md)

## Reference docs (supporting)
- [`SOLID.md`](./SOLID.md) — SOLID mapping and anti-patterns
- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — layered architecture notes
- [`DATA-FLOW.md`](./DATA-FLOW.md) — read/write flows
- [`PORTS.md`](./PORTS.md) — port contracts
- [`EXTENSION.md`](./EXTENSION.md) — safe extension patterns
- [`TESTING.md`](./TESTING.md) — testing strategy

## Notes
- Implementation slices and decisions are tracked in **FINAL-PLAN.md** (with invariants: learner/runtime flow unchanged; admin/CMS authoring flow/IA unchanged unless explicitly stated).
- Keep changes incremental; prefer facades/re-exports when reorganizing `src/modules/world-client/*`.
