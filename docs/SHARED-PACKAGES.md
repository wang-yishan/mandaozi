# Shared Packages Guide

This document defines how `packages/` is structured so web (and a future mobile app) can share business logic without sharing UI.

## Goals

- Keep domain rules framework-agnostic and reusable.
- Keep web-only code (Next.js, React DOM, browser globals) in `src/`.
- Avoid duplicated business logic by moving engines into `packages/` and leaving thin re-export shims in `src/modules/*`.

## Workspace Packages

| Package | Name | Purpose |
|---|---|---|
| `packages/shared` | `@mandaozi/shared` | Platform-neutral types, Zod schemas, constants, and i18n core/services/adapters |
| `packages/business` | `@mandaozi/business` | Domain rules, ports, and use cases per business module |
| `packages/api` | `@mandaozi/api` | Transport-agnostic API contracts/client interfaces (no platform fetch/UI coupling) |
| `packages/validation` | `@mandaozi/validation` | Thin re-export of `@mandaozi/shared/schemas` (single schema source remains in shared) |
| `packages/config` | `@mandaozi/config` | Shared base config (tsconfig base) |

Imports use source aliases (no build step):

- `@mandaozi/shared/*` -> `packages/shared/src/*`
- `@mandaozi/business/*` -> `packages/business/src/*`
- `@mandaozi/api/*` -> `packages/api/src/*`
- `@mandaozi/validation/*` -> `packages/validation/src/*`

## Boundary Rules

Shared packages **must not** import or use:

- `next`, `next/*`, `react-dom`
- `window`, `document`, `localStorage`, `sessionStorage`
- `@/db/*` or any web-only module

Enforced by:

- Per-package `tsconfig.json` with `lib: ["ES2022"]` (no DOM types)
- Biome `noRestrictedImports` / `noRestrictedGlobals` overrides for `packages/**`

## SOLID Placement Rules

| If the code is... | Put it in... |
|---|---|
| Pure calculation, state transition, scoring, validation rule | `packages/business/<module>/src/domain/` |
| I/O contract (`Store`, `Reader`, `Clock`, `MessageSource`) | `packages/business/<module>/src/ports/` |
| Orchestration of domain + ports | `packages/business/<module>/src/application/` |
| Reusable DTO / data shape | `<module>/src/types/` or `packages/shared/src/types/` |
| Zod schema (single source of truth) | `packages/shared/src/schemas/` (infer TS types from schema) |
| Framework-neutral constant | `packages/shared/src/constants/` |
| Drizzle / Supabase / Next-specific adapter | `src/modules/<module>/infrastructure/adapters/` |
| Server Action / provider wiring | `src/modules/<module>/composition/` |
| React component / hook | `src/modules/<module>/ui/` |
| Web-only i18n (next-intl adapter, routing, navigation, request) | `src/i18n/` |

## SOLID Mapping

- **S (Single Responsibility):** domain = rules only; infrastructure = I/O only; composition = wiring only; ui = presentation only.
- **O (Open/Closed):** add a new rule or adapter without changing consumers; extend ports/domain.
- **L (Liskov Substitution):** any port implementation (Drizzle, mock, future mobile SQLite/Supabase) is interchangeable.
- **I (Interface Segregation):** split read/write ports; consumers depend only on what they use.
- **D (Dependency Inversion):** use cases receive ports by injection; composition is the only wiring point.

## Migration Pattern (Move + Shim)

When extracting an existing module:

1. Move pure rules/types to `packages/business/<module>/src/...`.
2. Keep `src/modules/<module>/engine.ts` (or original entry) as a thin re-export shim:
   ```ts
   export * from "@mandaozi/business/<module>";
   ```
3. Move persistence to `src/modules/<module>/infrastructure/adapters/` implementing ports.
4. Wire in `src/modules/<module>/composition/`.
5. Run `bun test`, `bun run lint`, `bun run build`.

## Testing

- Run all tests: `bun test`
- Domain/use-case tests live next to code (`*.test.ts`) inside `packages/`.
- Domain tests must not import DB, Next, or React.

## Future Mobile Consumption

A future `apps/mobile` (React Native/Expo) will:

- import `@mandaozi/business/*` and `@mandaozi/shared/*` directly;
- provide its own `infrastructure/adapters` (e.g. SQLite/Supabase client for mobile);
- provide its own `composition/` and UI;
- reuse domain rules, schemas, and types unchanged.

## Current status (evidence-based)

- `bun run check` passes (packages boundaries + package typechecks + package tests).
- `next build --webpack` passed on a clean run (route manifest completed). Turbopack default build fails in this bun-symlink environment with `Invalid symlink: Invalid argument (os error 22)` during next package resolution (`try_get_next_package`/`read_package_json`); treat as env/tooling blocker unless build config is intentionally changed.

## Known blockers / deferred by decision

- **Playground extraction deferred (manual):** `src/lib/playground/*` pure helpers were not moved because there are active uncommitted playground-related changes (`src/modules/playground/**`, `src/lib/playground/**`, `data/songs/**`, `scripts/**`, related i18n playground messages, and modified `package.json`). Do not extract until those changes are clean/committed.
- **Class-delivery scope (decision):** key lifecycle/progress/eligibility/policy rules and command/row builders/use-cases are extracted to `packages/business/src/class-delivery/*` with tests/adapters (incl. access/status/activate/grant, assessment submission, material upload, certificate issuance orchestration). Remaining class-delivery server actions are mostly CRUD pass-through web adapters (auth/parse/repo/revalidate) and were intentionally left thin.
- **Full repo suite:** not fully green due unrelated pre-existing failures outside this extraction scope; fast gate is `bun run check`.

## Module Status (targeted slice)

| Module | Package business logic | Web adapter / wiring | Web-only by design | Mobile readiness |
|---|---|---|---|---|
| `assessments` | `packages/business/src/assessments` (domain split, start/submit use cases, ports, tests) | `src/db/repositories/assessment-attempts.repo.ts` uses `submitAssessment` + Drizzle port adapter; `src/modules/assessments/*` shims | Auth/DB/revalidate routes stay web | Ready via ports (`AssessmentAttemptStore`, `Clock`, `IdGenerator`) + memory-store tests |
| `catalog` | `packages/business/src/catalog` (P3 pure metadata/getter + test) | `src/features/catalog/constants/p3.ts` maps metadata to Lucide icons; web barrel/components in `src/features/catalog/*` | React icon/catalog UI/components stay web-only | Pure metadata reusable; UI stays platform-specific |
| `class-catalog` | `packages/business/src/class-catalog` (data/filter/schema/types + test) single source | Web UI/barrel in `src/features/class-catalog/*` imports from package | Catalog UI components | Reusable by web/mobile; UI separate |
| `class-delivery` | `packages/business/src/class-delivery` (rich domain/application/ports/tests; mutations wired via use-cases incl. access/enrollment lifecycle/create/change/activate/grant/backfill, material upload+status, certificate issuance, student assessment submit, record/create assessment result, attendance, assignment create/status/review/submit, graduation requirements upsert, schedule/session create, program/batch/curriculum create/update/delete) | `src/features/class-delivery/server/actions.ts` parse/auth/revalidate + delegates mutations to use-cases; UI in `src/features/class-delivery/components/*`; repos provide Drizzle adapters/ports (e.g. `createCertificateIssuancePorts()`, `createBackfillEnrollmentsPorts()`) | Read/list/get actions remain thin web adapters (no extractable domain rule); backfill/maintenance is wired through use-case+ports; Next auth/headers/revalidate/Drizzle/UI stay web | Domain/use-cases portable; DB adapters remain platform-specific; mobile assessment store stub exists |
| `classes` | `packages/business/src/classes` (code/lifecycle domain + create/update/archive preparation use cases + ports + tests) + schema in `@mandaozi/shared/schemas/class` | `src/features/classes/server/actions.ts` calls prepare use cases with repo reader port; components in `src/features/classes/components/*`; repo keeps persistence/defense-in-depth | DB repos, Next actions/revalidate, UI components | Domain/use-cases portable; persistence adapters web/mobile-specific |

## Final Target-Module Audit (catalog, class-catalog, classes, class-delivery)

| Module | Business logic source of truth | Web adapter retained | Removed / avoided duplication | Completion |
|---|---|---|---|---|
| `catalog` | `packages/business/src/catalog` | `src/features/catalog/*` (icon mapping + web barrel/components) | No duplicate P3 metadata; UI/icon mapping stays web-only | ✅ Complete (scoped) |
| `class-catalog` | `packages/business/src/class-catalog` | Web UI/barrel in `src/features/class-catalog/*` (imports delegated to package) | Duplicate web test + data/filter/schema/types shims removed; package is source | ✅ Complete |
| `classes` | `packages/business/src/classes` + `packages/shared/src/schemas/class.ts` | `src/features/classes/server/actions.ts` + `src/features/classes/components/*` (web adapters/UI); repo imports package directly | Duplicate schema/types/index shims removed; actions/components/repo import package/shared directly | ✅ Complete (business slice) |
| `class-delivery` | `packages/business/src/class-delivery` (domain + application use-cases/ports/tests) | `src/features/class-delivery/server/*` + `src/features/class-delivery/components/*` (web adapters/UI) + `src/db/repositories/*` Drizzle adapters | Mutations with real orchestration routed through use-cases/ports; no new direct-repo mutation logic in actions | ✅ Mutations standardized; read/list/get thin adapters intentionally web-only |

**Verification (latest):** `bun run typecheck:packages` ✅, `bun run typecheck` ✅, `bun run test:packages` ✅ (223 pass / 0 fail / 492 expect() calls / 75 files).
