# i18n Docs

Documentation for Mandaozi internationalization (i18n).

## Contents

- [Adding a New Language](./adding-a-new-language.md) — step-by-step guide for agents and developers to add a new locale safely (one-by-one rollout).

## Current i18n Design (Summary)

- Framework: `next-intl` (Next.js App Router)
- Default locale: `id`
- Supported locales: defined in `src/i18n/routing.ts`
- Message loading: route-specific lazy namespace loading (`src/i18n/request.ts`)
- Fallback order: `target -> en -> id -> raw key`
- UI hook layer: `@/i18n/hooks` (components should not import `next-intl` directly)
