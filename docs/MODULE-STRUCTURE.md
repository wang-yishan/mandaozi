# Module Structure Guide

Simple guide for where code should go when building or refactoring a module (feature) in this project.

Goal: **web-first now, mobile-ready later** without rewriting business logic.

---

## 1) The basic rule

Do **not** put everything in one module folder.

Split code by responsibility:

- **Pure business/domain logic** -> `packages/*`
- **Web UI + web adapters** -> `src/features/*`
- **Route/metadata wiring** -> `src/app/*`
- **Old `src/modules/*`** -> migrate away, then delete when safe

This keeps logic reusable for a future mobile app (`apps/mobile`) and keeps web code clean.

---

## 2) Where to put files

### `packages/shared/` (cross-domain, pure)
Use for reusable, platform-neutral code shared across domains.

Examples:
- shared types/DTOs
- Zod schemas
- constants/utilities
- pure cross-feature logic (e.g. playground drill/questions/ports)

Rules:
- No React, Next.js, Zustand, DOM, `window`, `localStorage`
- No DB imports
- Can be used by web, server, and future mobile

### `packages/business/` (domain/business logic, pure)
Use for module/domain rules and contracts.

Examples:
- domain types (`MasteryCardVM`, roadmap types)
- pure rules/selectors/builders (`buildHomeDashboard`, `nextOnboardingStep`)
- href/id helpers, progression rules, scoring/ranking logic
- pure view-model builders

Rules:
- No React, Next.js, Zustand, DOM, browser APIs
- No DB imports
- No imports from `src/*`
- Prefer depending on `packages/shared` only when needed

### `src/features/<module>/` (web implementation)
Use for web-specific code for that module.

Typical structure:
```text
src/features/<module>/
  components/   # React UI
  hooks/        # web adapters (store/action -> business input)
  server/       # server composition/use-cases (DB + business) when needed
  lib/          # small web-only helpers (optional)
  index.ts      # public exports (barrel)
```

Rules:
- UI renders; hooks/adapters connect UI to data/state.
- Call pure business logic from `packages/business` / `packages/shared`.
- Browser APIs (e.g. `window.speechSynthesis`) stay here (or in a web adapter), not in packages.
- Server DB orchestration may live in `server/` (server layer), not in `packages/business`.

### `src/app/` (routes only)
Use for Next.js App Router pages/layouts/metadata.

Rules:
- Keep route files thin (metadata + data loading + render feature component).
- No business rules inside route files.
- Import from `@/features/*` barrels when possible.

### `src/modules/*` (legacy)
Old location used during migration.

Rules:
- Do not add new feature UI here.
- Migrate code out safely, then delete the module folder.

---

## 3) Quick decision guide (where does this file go?)

- **Pure function/type/rule with no web/DB dependency?** -> `packages/business` (or `packages/shared` if cross-domain)
- **React component?** -> `src/features/<module>/components`
- **Hook that reads Zustand / calls server action / uses browser API?** -> `src/features/<module>/hooks` (or adapter)
- **Needs DB repos / server-only composition?** -> `src/features/<module>/server` (or existing server layer)
- **Next.js route page/layout/metadata?** -> `src/app/...`
- **Static domain content/data used by logic/seed?** -> `packages/business/<module>/...` (if domain-owned)

---

## 4) SOLID (simple version)

- **S (Single Responsibility):** one file does one job (rule, adapter, or UI).
- **O (Open/Closed):** prefer data/config + small pure functions over hardcoded branching everywhere.
- **L (Liskov):** keep contracts stable (`input -> output` types) so callers don't break.
- **I (Interface Segregation):** pass small props/inputs, not giant objects/stores.
- **D (Dependency Inversion):** UI depends on business contracts/functions; business does not depend on UI/framework.

Practical example:
- Pure rule: `buildHomeDashboard(source)` in `packages/business`
- Web adapter: `useHomeDashboard()` reads Zustand store and calls `buildHomeDashboard()`
- UI: `HomeDashboard` renders the result

---

## 5) Safe migration flow (when refactoring an old module)

Use this order to avoid breaking imports:

1. **Inventory**
   - Find all imports to `@/modules/<module>`.
   - Identify what is pure logic, server composition, and UI.

2. **Move pure logic first**
   - Put/confirm domain logic in `packages/business` or `packages/shared`.
   - Add/update tests for pure logic.

3. **Move UI/adapters next**
   - Create `src/features/<module>/...`.
   - Update imports to use package business/shared logic.

4. **Switch routes/consumers**
   - Update `src/app/*` and other consumers to `@/features/<module>` or package imports.
   - Keep route files thin.

5. **Verify**
   - Run relevant tests and `tsc --noEmit`.
   - Check no remaining `@/modules/<module>` references.

6. **Delete old module**
   - Remove `src/modules/<module>` only after verification passes.

---

## 6) Real examples in this repo

### `mastery`
- Business/contracts (pure): `packages/business/src/mastery/`
- Server composition: `src/features/mastery/server/mastery-service.ts`
- Web UI: `src/features/mastery/components/mastery-complete-button.tsx`
- Routes: `src/app/[lang]/(app)/dashboard/mastery/...`

### `home`
- Business logic: `packages/business/src/home-dashboard/`
- Web adapter/UI: `src/features/home/hooks/*`, `src/features/home/components/*`

### `roadmaps`
- Business logic + content: `packages/business/src/roadmaps/`
- Web UI: `src/features/roadmaps/`

### `playground`
- Pure logic/data: `packages/shared/src/playground/`
- Web UI/adapters: `src/features/playground/`

---

## 7) Do / Don't checklist

### Do
- Put reusable rules in `packages/business` or `packages/shared`.
- Keep UI components focused on rendering.
- Use feature barrels (`src/features/<module>/index.ts`) for stable imports.
- Check references before deleting old module folders.

### Don't
- Don't put business rules in route files or large UI components.
- Don't import `window`, React, Next.js, or Zustand into `packages/*`.
- Don't import `@/modules/<old-module>` in new code.
- Don't delete a module folder before grep/tests/typecheck confirm it's unused.

---

## 8) New module quick start (manual)

When creating a new module:

1. Create/confirm domain logic in `packages/business/src/<module>/` (or `packages/shared` if truly shared).
2. Create `src/features/<module>/components` (+ `hooks/` / `server/` if needed).
3. Wire route in `src/app/...` to the feature.
4. Add tests for pure business logic.
5. Run typecheck/tests.
6. If migrating from `src/modules/<module>`, delete old folder only after no references remain.
