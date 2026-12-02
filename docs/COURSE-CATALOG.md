# Course Catalog (`/courses`)

## Status

UI-first implementation. The page is a **standalone public page** with **typed demo data**.

- **No database changes.** No schema, migration, admin UI, or payment changes in this phase.
- **No new dependencies.** Uses `next/link`, `lucide-react`, Tailwind, and scoped CSS.

## Route

- `src/app/courses/page.tsx`
- `src/app/courses/courses.css`
- `/courses` is added to `publicPaths` in `src/proxy.ts`.

## Data

- `src/modules/class-catalog/data.ts` — labels + `DEMO_COURSES`.
- `src/modules/class-catalog/types.ts` — `CatalogCourse`, filter, sort, HSK, price types.

`CatalogCourse` contract:

```ts
id, name, description, level, hskLevels, type, learningMethod,
duration, priceIdr, topics, coverHanzi, coverTone,
recommendationRank?, enrollmentClassId?
```

`priceIdr` is integer rupiah. Course covers are **CSS-only** gradients with a hanzi character; no image assets. `enrollmentClassId` is optional and maps to a real upcoming class when present.

## Filtering / sorting

- `src/modules/class-catalog/filter.ts` — pure, React-free logic.
- `applyCatalog(courses, filters, sort)`.
- **OR within a group, AND across groups, AND with search.**
- Search: name, description, level, HSK, type, method, topics, hanzi.
- Sort: `recommended`, `price_asc`, `price_desc`, `name_asc`.
- Reset clears search + filters + topic chip; keeps sort.

## Layout

- Desktop (≥1024px): sticky filter sidebar on the left, two-column course grid.
- Tablet/mobile (<1024px): single-column grid; filters live in a **floating bottom toolbar** with an active-filter badge and result count. Tapping it opens a bottom sheet (backdrop, Escape/close/apply/reset) so the sidebar is never duplicated inline.
- Search, sort, and topic chips stay in the catalog toolbar on all sizes.

## Enrollment handoff

**Daftar** → `/kelas-intensive?class=<enrollmentClassId>#daftar`, or `/kelas-intensive#daftar`.

Changes:

- `/kelas-intensive` reads `class`, validates it against upcoming classes, passes `initialInterestedClassId`.
- `IntensiveRegistrationForm` uses it as the default `interestedClass`.
- `#daftar` anchor scrolls to the form.
- Invalid/unmapped class falls back silently; the server action re-validates.
- Links use `prefetch={false}`.

## Verification

```bash
bun test src/modules/class-catalog/filter.test.ts
bun run lint
bunx tsc --noEmit
bun run build
```

## Later phase (not in scope)

Wire `CatalogCourse[]` from the database. Choose:

- extend `classes`, or
- add a `courses` table linked to `classes`.

Then add catalog fields to admin, server-side filtering/pagination, and make `enrollmentClassId` come from real upcoming classes. The UI/filter contract can stay unchanged.
