# Theme System

Folder-based theme system for Mandaozi. Each theme is self-contained and documented.

## How it works

- **Source of truth:** `next-themes` with `attribute="data-theme"` on `<html>`.
- **Provider:** `src/components/providers/theme-provider.tsx` reads the registered theme list from this folder.
- **Tokens:** each theme defines a full set of CSS variables (app + shadcn/ui) under `html[data-theme="<id>"]`.
- **No Zustand theme state.** Use `useAppTheme()` (`src/themes/use-app-theme.ts`) in client components.

## Folder structure

```text
src/themes/
├── index.ts            # Registry (THEMES, ThemeName, DEFAULT_THEME)
├── styles.css          # Imports all theme token files
├── use-app-theme.ts    # Typed hook wrapper
├── README.md
├── _template/          # Copy this to create a new theme (not registered)
├── light/              # Default light (preserved original)
├── dark/               # Default dark (preserved original)
└── vermilion/          # Custom: Chinese vermilion red
```

## Add a new theme

1. Copy the template:
   ```bash
   cp -r src/themes/_template src/themes/<your-id>
   ```
2. Edit `src/themes/<your-id>/index.ts` (`id`, `label`, `description`).
3. Edit `src/themes/<your-id>/tokens.css` (set colors; keep selector `html[data-theme="<your-id>"]`).
4. Edit `src/themes/<your-id>/README.md` (document the palette).
5. Register it in `src/themes/index.ts`:
   ```ts
   import { yourTheme } from "./<your-id>";
   export const THEMES = [light, dark, vermilion, yourTheme] as const;
   ```
6. Import its CSS in `src/themes/styles.css`:
   ```css
   @import "./<your-id>/tokens.css";
   ```

That's it. The provider and theme switchers update automatically.

## Rules

- Do **not** hardcode colors in components; use `var(--token)`.
- Do **not** delete existing themes; add new ones.
- Keep both app tokens and shadcn/ui tokens complete in every theme.
- Keep `:root` in `globals.css` for non-color values only (fonts, radius, safe-area). 
