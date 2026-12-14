# Theme Template

Copy this folder to create a new theme.

## Steps

1. Copy the folder:
   ```bash
   cp -r src/themes/_template src/themes/<your-id>
   ```
2. Edit `index.ts` — set `id`, `label`, `description`.
3. Edit `tokens.css` — replace values with your palette (keep the selector as `html[data-theme="<your-id>"]`).
4. Document your colors in this `README.md` (replace this content).
5. Register the theme:
   - add import + entry in `src/themes/index.ts`
   - add `@import "./<your-id>/tokens.css";` in `src/themes/styles.css`

After that, the provider and every theme switcher picks it up automatically.
