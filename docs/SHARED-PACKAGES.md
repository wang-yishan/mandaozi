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
| `packages/config` | `@mandaozi/config` | Shared base config (tsconfig base) |

Imports use source aliases (no build step):

- `@mandaozi/shared/*` -> `packages/shared/src/*`
- `@mandaozi/business/*` -> `packages/business/src/*`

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
