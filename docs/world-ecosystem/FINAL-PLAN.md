# World Ecosystem — Final Plan (Single Structured & Tidy)

This is the **single, authoritative final plan** for the World Ecosystem (learner/runtime + admin/CMS context notes) in Mandaozi.  
Companion references (kept for detail): `SOLID.md`, `ARCHITECTURE.md`, `DATA-FLOW.md`, `PORTS.md`, `EXTENSION.md`, `TESTING.md`.

---

## 1) Scope & invariants (do not violate)

### 1.1 Learner/runtime flow (unchanged)
- Learner navigation/structure remains the same (e.g. **world → location → region → scenarios → …** and existing `/dashboard/world/*` routes: world list, category, lesson, complete, progress).
- This plan changes **internal behavior** (wrappers, adapters/helpers, server-action usage, copy/state handling), not URLs or the top-level flow.

### 1.2 Admin/CMS authoring flow & dashboard (unchanged in this plan’s implementation slices unless stated)
- Authoring pipeline (example): `Create World → Create Regions → Create Locations → Create Scenarios → Configure NPC Dialogue → Create Quests → Create Objectives → Attach Activities → Configure Rewards → Preview World → (validate) edit/publish → Publish World` (under `/dashboard/worlds` context).
- CMS expectations: draft/preview/published/archived states; admin manages worlds/regions/locations/assets, scenarios, NPC/dialogue, quests/objectives, attach practice/activities, configure challenges/rewards/unlocks, preview/publish.
- Dashboard structure (reference): `/dashboard/worlds` with World Overview, World Builder (General Settings, Map & Regions, Locations, Scenarios, Characters & Dialogues, Quests, Activities, Rewards), User Progress, Analytics.
- **No admin/CMS IA or workflow changes** in the slices defined here except accidental-break prevention (out of scope otherwise).

### 1.3 Non-negotiables (engineering)
- UI/components must not import `@/db/*` directly.
- UI/components must not import mock data directly (use composition/server boundaries).
- Progression/unlock/business rules that must be testable stay **pure** (no Next/DB) in domain/utils/application layers as appropriate.
- **Server is source of truth** for authoritative progression/completion (learning items / mastery flows), not client snapshots.
- Prefer incremental, non-breaking changes (facades/re-exports) while converging on the tidy structure below.

---

## 2) Target tidy file group (canonical)

Logical layout under `src/modules/world-client/` (incremental migration; keep public exports stable via `index.ts` and facades when moving):

```
src/modules/world-client/
├── index.ts                    # stable public API / namespace exports
├── types/                      # DTOs, view-facing types (no DB/Next coupling)
├── domain/                     # pure rules: progress mapping, completion label rules, view-model logic
├── application/                # use-cases/orchestration that depend on ports only
├── ports/                      # interfaces (WorldContentReader, WorldProgressStore, etc.)
├── infrastructure/             # adapters (DB/mock) implementing ports
├── composition/                # server composition roots, wiring, server action bridges
├── ui/                         # components, hooks, pages-adjacent UI (presentation)
├── constants/
├── mock/
└── utils/                      # shared pure helpers (may be folded into domain over time)
```

**Current repo note:** some code still lives under legacy paths (e.g. `server/*`, mixed `components/*`, `utils/*`). The goal is a **tidy logical group** via re-exports and staged moves—not a big-bang rewrite.

---

## 3) SOLID design system (how code is organized)

### SRP (Single Responsibility)
- **Domain/utils (pure):** e.g. completion ref→label mapping (`utils/completed-lesson-label.ts` / domain equivalent), world progress view derivation (`utils/world-progress-view.ts`), unlock/progression rules (`utils/world-progression.ts`), CMS→player mapping (`server/cms-to-player.ts` today).
- **Application/use-cases:** validate inputs, enforce orchestration, call ports (e.g. `application/record-world-event.ts`).
- **Infrastructure/adapters:** implement ports, talk to DB/cache (`infrastructure/adapters/*` or current `server/adapters/*`).
- **Composition:** wire defaults, export server-facing read/action helpers (`composition/*` or `server/world-data.ts`, `server/progress-actions.ts`).
- **UI:** render + user interaction only; no direct DB/mock imports; delegate to server actions/composition outputs.

### OCP (Open/Closed)
- Add new content sources by implementing `ports` + new adapter, wire in composition (no UI changes).
- Extend progression/unlock rules by extending types + pure evaluators in domain (add tests), not by editing UI conditionals.
- Add new world lesson completion surfaces by reusing centralized helpers/adapters and server actions, not duplicating string logic.

### LSP (Liskov Substitution)
- Any `WorldContentReader`/`WorldProgressStore` implementation must satisfy the same DTO/contract shapes (DB vs mock interchangeable for consumers).
- View-model helpers must behave consistently for equivalent logical inputs (ref vs legacy title handling documented in one place).

### ISP (Interface Segregation)
- Separate read vs write ports (`WorldContentReader` vs `WorldProgressStore`).
- UI consumes narrow DTOs/view models, not whole repository surfaces.
- Server actions expose small, explicit operations (e.g. complete-by-source) rather than a grab-bag.

### DIP (Dependency Inversion)
- High-level application/domain logic depends on **ports**, not Drizzle or mock globals.
- Composition roots select concrete adapters; tests inject fakes.
- `learner` client store is a **mirror/cache** for UX; authoritative progression comes from server/learning-item flows (direction enforced over time).

---

## 4) Current state snapshot (aligned with codebase)
- **Docs hub:** `docs/WORLD-ECOSYSTEM.md` → `docs/world-ecosystem/*`. This file is the final plan.
- **World module:** layered facades present (`src/modules/world-client/{ports,domain,application,infrastructure,composition,ui,...}`) with re-exports; `src/modules/world-client/index.ts` stable entry.
- **Learner/runtime (recent):**
  - `WorldLessonClient`: loads data-driven lesson context by `sourceRef=/dashboard/world/<categoryId>/lesson`, can immediately redirect to canonical internal target when different (**wrapper → existing practice/assessment/content flows**), minimal server completion sync via `completeLearningItemBySourceAction` (no attempt/evidence tables written in S1).
  - `CompletePage`: neutral result/redirect shell; no client-authoritative XP/lesson math; best-effort server completion sync for known refs.
  - Centralized helpers (S1): `utils/completed-lesson-label.ts` (`resolveCompletedLessonDisplay`), `utils/world-progress-view.ts` (`getWorldLessonRef`, `isCategoryCompletedByRefs`) used in world pages and home streak UI (partial adoption).
- **Server actions (learning items):** `src/app/actions/learning-items.ts` (`completeLearningItemAction`, `completeLearningItemBySourceAction`) with best-effort linkage to roadmap node completion; auth + validation.
- **Persistence notes:** `src/app/actions/user-state.ts` marks learner snapshot save as **legacy for authoritative progression** (P1-A). `completedLessons` may still exist in snapshot/store as mirror during migration (P2-H/P3-K in progress).

---

## 5) Phased roadmap (consolidated)

### P0 — Tidy docs + structure (done/in place)
- Canonical docs under `docs/world-ecosystem/`; this final plan is the entry point.
- Facades/re-exports in `src/modules/world-client/*` to allow incremental moves without breaking imports.

### P1 — Server authoritative (in progress)
- **Done (S1):** explicit legacy note on snapshot saves; `CompletePage` no longer presents client lesson XP as authority; lesson wrapper uses server sync action for minimal progress.
- **Remaining clarifications to drive implementation:**
  - Define what learner snapshot may still own long-term (UI prefs only vs temporary cache) — documented in code comments; formalize if needed.
  - Optional: further reduce any remaining client-bypass patterns in other world flows (audit as encountered).

### P2 — Replace lesson prototype / wrapper model (direction locked by choices; incremental)
- **Locked direction (this plan cycle):** world lesson entry is a **wrapper** that routes into existing practice/assessment/content flows when canonical differs (**immediate redirect**); completion sync is **minimal** via `user_learning_item_progress` + best-effort roadmap node links (**P2-D**). **No new attempt/evidence tables** in S1.
- **Open work (future slices, decide when scheduling):**
  - If any category must remain an **in-app lesson player** (not redirect), define mapping rules and content source (CMS/meta vs dedicated tables) consistent with SOLID (domain rules pure, adapters for storage).
  - Define whether/when to add minimal attempt/result records (only if product requires) without violating “no new tables in S1”.
  - Ensure all completion entrypoints converge on server actions (no client-only mastery writes).

### P3 — Consolidate progress, IDs, unification, schema/packages (incremental)
- **S1 delivered:** `resolveCompletedLessonDisplay` (P3-C), `world-progress-view` helpers (P3-D), partial adoption in `world-page.tsx`, `world-progress-page.tsx`, `home-streak-page.tsx`.
- **Remaining:**
  - **P3-K (bigger):** migrate remaining readers of `completedLessons` array (store/snapshot consumers) to a **server-provided progression query/view**; define API/view model; reduce mirror reliance.
  - **P2-H:** implement dedicated authoritative progression signals end-to-end where needed (beyond current patterns) and retire snapshot as truth for completion.
  - **Unification:** apply adapter/view-model patterns to more surfaces (unlock/status, progress pages) once server view exists.
  - **Schema/FK/soft-link cleanup and `packages/*` contracts:** only when stable; **P3-H** = no schema work in S1 unless trivial blocker (none done).

---

## 6) Slice S1 (completed work summary) — reference implementation
- Centralized label helper + world progress helpers added; used in listed files.
- `WorldLessonClient`: immediate canonical redirect; minimal server sync only.
- `CompletePage`: neutral shell, best-effort server sync, no client XP authority.
- Biome-verified on touched files (see git/history or PR notes).  
This section is the record of what is **done** under this final plan; future slices should append status here or in a short `PROGRESS.md` if desired.

---

## 7) Testing & verification expectations
- **Domain/utils:** unit tests for pure helpers (label resolution, progress view predicates) and existing progression/cms-mapping tests where touched behavior relates (`docs/world-ecosystem/TESTING.md`).
- **Use-cases/application:** tests with fakes for ports when orchestration changes.
- **Verification cadence (per slice):** at minimum **Biome** on touched files (V-C style) unless a slice states otherwise; `tsc` when feasible (note environment noise like stale `.next/types` separately).
- **No live correctness claims from static analysis alone** — compiler/tests/lint complement structural refactors.

---

## 8) Definition of “done” for the overall plan (target)
- Learner runtime flow unchanged; admin/CMS flow unchanged.
- Authoritative completion/progression for world lessons flows through server actions/repositories (not client snapshot as truth), with UI mirrors only where explicitly transitional and documented.
- One tidy `docs/world-ecosystem/` hub with this **FINAL-PLAN.md** as the single plan of record (others as references).
- `src/modules/world` converged toward the target layered group with stable public exports and SOLID boundaries enforced in reviews.

---

## 9) Change log (this document)
- **vFinal (this file):** consolidated invariants, SOLID mapping, phased roadmap, S1 summary, and forward work into one structured plan. 
