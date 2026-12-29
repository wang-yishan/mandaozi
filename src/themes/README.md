# Theme System (Theme × Mode)

Folder-based theme system for Mandaozi. Themes and modes are separated.

## Contract

- **Source of truth:** `ThemeProvider` (`src/components/providers/theme-provider.tsx`), client-side (no injected `<script>`; React 19 hydration safe).
- **DOM:** `<html data-theme="<id>" data-mode="light|dark" data-mode-setting="light|dark|system">` and `.dark` class when resolved mode is dark.
- **Storage:** `mandaozi-appearance` JSON `{ "theme": "vermilion", "mode": "system" }`. Legacy `mandaozi-theme` is migrated automatically. Invalid stored values fall back to defaults.
- **Hook:** `useAppTheme()` (`src/themes/use-app-theme.ts`) returns `{ theme, mode, resolvedMode, mounted, setTheme, setMode }`.

## Structure

```text
src/themes/
├── index.ts                 # THEMES registry + markers (source of truth)
├── styles.css               # shared + theme imports (markers) + visual-system
├── tokens/shared.css        # shadcn/ui mapping + derived Ref aliases (once)
├── vermilion/{index,light.css,dark.css,README.md}
├── jade/...
├── imperial/...
├── ink/...
├── _template/               # generator template (placeholders)
├── visual-system.css        # Ref animations/motifs (data-mode aware)
├── themes.test.ts           # contract tests
└── use-app-theme.ts
```

## Add a new theme (recommended)

```bash
bun run theme:create ocean --label "Ocean"
# preview only:
bun run theme:create ocean --label "Ocean" --dry-run
```

The generator:
- validates the id (`^[a-z][a-z0-9-]{1,23}$`, no reserved/existing ids),
- scaffolds `src/themes/<id>/{index.ts,light.css,dark.css,README.md}` from `_template`,
- registers the theme between markers in `src/themes/index.ts` and `src/themes/styles.css`,
- validates the theme contract before/after generation.

Then:
1. Edit color values in `light.css` and `dark.css` (keep token names/selectors).
2. (Optional) add translation key `<id>` in `src/i18n/messages/en/profile.json` and `src/i18n/messages/id/profile.json`. Missing keys safely fall back to `label`.
3. Run `bun run test:themes`.

No TSX changes are required: `AppearanceControls` reads the registry and i18n automatically.

## Manual registration (fallback)

Only if the generator cannot be used:
1. Copy `_template` to `src/themes/<id>/` and replace placeholders.
2. Add import + entry between `@theme-*` markers in `src/themes/index.ts`.
3. Add both CSS imports between markers in `src/themes/styles.css`.
4. Run `bun run test:themes`.

## Token / selector rules

- Selector per combo: `[data-theme="<id>"][data-mode="light|dark"]`.
- Every combo must define the required app/scene tokens (enforced by `themes.test.ts`).
- `src/themes/tokens/shared.css` provides shadcn mapping and Ref alias defaults; combos may override aliases for fidelity.
- `@custom-variant dark` in `src/app/globals.css` targets `[data-mode="dark"]`.
- Do not hardcode colors in components; use `var(--token)`.

## Safety model

- Themes are static build-time assets (no runtime CSS injection/loading, no remote theme registry).
- Theme/mode values are validated (`isThemeId` / `isThemeMode`); unknown stored values fall back to defaults.
- Registry and CSS wiring are explicit and auditable (marker-delimited blocks).
- `bun run test:themes` enforces selector, token, and wiring contracts.

## Notes

- Ref landing ornaments are intentionally `vermilion`-only (`VermilionOnly`); new themes still work via tokens.
- `LandingNavbar` (shared public pages) does not expose appearance controls by design.
