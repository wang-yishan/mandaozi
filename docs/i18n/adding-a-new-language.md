# Adding a New Language (i18n)

This project uses a SOLID-style i18n layer on top of `next-intl` (App Router).
Current languages: `id` (default) and `en`. New languages should be added **one by one**.

## Quick Summary

To add a new language (example: `jp`), you only need to:
1. Register the locale in `routing.ts`
2. Add Intl locale mapping in `formatters.ts`
3. Add a static message loader block in `request.ts`
4. Add translation JSON files under `src/i18n/messages/<lang>/`

No page/component refactor is required if the page already uses `@/i18n/hooks` / `@/i18n/server`.

---

## Step-by-Step (Agent or Manual)

### 1) Register the locale

**File:** `src/i18n/routing.ts`

Add the locale code to `locales`:

```ts
export const routing = defineRouting({
  locales: ["id", "en", "jp"] as const,
  defaultLocale: "id",
  localePrefix: "always",
});
```

Notes:
- Keep `defaultLocale` as `id` unless product decides otherwise.
- `AppLocale` type is derived automatically from `routing.locales`.

### 2) Add Intl locale mapping (date/number formatting)

**File:** `src/i18n/formatters.ts`

Add the BCP 47 locale used by `Intl`:

```ts
const intlLocale: Record<AppLocale, string> = {
  id: "id-ID",
  en: "en-US",
  jp: "ja-JP",
};
```

This is used by date/number formatting helpers.

### 3) Add static message loader block

**File:** `src/i18n/request.ts`

Because this project uses static imports for bundler reliability, add a new loader block for the locale.

Example pattern:

```ts
jp: {
  common: () => import("./messages/jp/common.json").then((m) => m.default as Messages),
  nav: () => import("./messages/jp/nav.json").then((m) => m.default as Messages),
  auth: () => import("./messages/jp/auth.json").then((m) => m.default as Messages),
  landing: () => import("./messages/jp/landing.json").then((m) => m.default as Messages),
  classes: () => import("./messages/jp/classes.json").then((m) => m.default as Messages),
  courses: () => import("./messages/jp/courses.json").then((m) => m.default as Messages),
  dashboard: () => import("./messages/jp/dashboard.json").then((m) => m.default as Messages),
  profile: () => import("./messages/jp/profile.json").then((m) => m.default as Messages),
  onboarding: () => import("./messages/jp/onboarding.json").then((m) => m.default as Messages),
},
```

Important:
- Keep namespace keys identical to the existing ones.
- If a namespace/file is missing, the loader returns `{}` and fallback will fill values.

### 4) Create translation JSON files

**Folder:** `src/i18n/messages/<lang>/` (example: `src/i18n/messages/jp/`)

Copy the full namespace set from `src/i18n/messages/id/` (recommended base) or `en/`:

- `common.json`
- `nav.json`
- `auth.json`
- `landing.json`
- `classes.json`
- `courses.json`
- `dashboard.json`
- `profile.json`
- `onboarding.json`

Recommended order (translate incrementally):
1. `common.json`
2. `nav.json`
3. `landing.json`
4. `auth.json`
5. Remaining namespaces by feature priority

This makes the UI shell usable first, then expands page by page.

---

## How It Works (Important Behavior)

### Route-specific lazy loading (performance)
`src/i18n/request.ts` loads only the namespaces needed by the current route (plus global `common` and `nav`).
This avoids loading all namespaces for every page.

Examples:
- `/en` (landing) -> `common`, `nav`, `landing`
- `/en/auth/login` -> `common`, `nav`, `auth`
- `/id/dashboard` -> `common`, `nav`, `dashboard`

### Fallback order
Missing translation keys fall back in this order:

`target locale -> en -> id -> raw key`

This means a new language can be shipped partially without blank/broken UI.

### Language switcher
`src/i18n/components/LanguageSwitcher.tsx` renders options from `routing.locales`, so newly registered locales appear automatically.

---

## Agent Checklist (Copy/Paste)

When adding a language `<lang>`:

- [ ] Add `<lang>` to `src/i18n/routing.ts` `locales`
- [ ] Add `<lang>` Intl mapping in `src/i18n/formatters.ts`
- [ ] Add `<lang>` loader block in `src/i18n/request.ts`
- [ ] Create `src/i18n/messages/<lang>/` with all namespace JSON files
- [ ] Translate `common.json` and `nav.json` first
- [ ] Run typecheck (`npx tsc --noEmit`) and fix locale typing issues if any
- [ ] Manually verify `/id`, `/en`, and `/<lang>` on the landing page

---

## Verification Commands

```bash
# Typecheck
npx tsc --noEmit

# Quick sanity check: locale appears in routing
rg "\"jp\"" src/i18n/routing.ts src/i18n/formatters.ts src/i18n/request.ts
```

Manual smoke test (recommended):
- Open `/id` and `/en` (regression)
- Open `/<lang>` (new locale)
- Switch language from the UI
- Check landing/auth/dashboard pages for missing-key fallback behavior

---

## Common Pitfalls

- **Added locale in `routing.ts` but forgot `formatters.ts`**  
  TypeScript will usually catch this.
- **Added locale but forgot loader block in `request.ts`**  
  Messages may fall back to `en/id`/raw keys.
- **Missing JSON file for a namespace**  
  Safe fallback kicks in (`{}` for that namespace), but translate it soon.
- **Nested key mismatch**  
  Keep the same JSON key structure as `id/en` (especially for nested namespaces like `auth` and `landing`).

---

## Related Files

- `src/i18n/routing.ts` (supported locales)
- `src/i18n/formatters.ts` (Intl locale mapping)
- `src/i18n/request.ts` (SSR message loading + lazy loading + fallback)
- `src/i18n/adapters/lazy-namespace-loader.ts` (route -> namespace map)
- `src/i18n/messages/<locale>/*.json` (translations)
- `src/i18n/components/LanguageSwitcher.tsx` (UI language switch)
