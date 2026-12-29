# Theme template

This folder is the source for `bun run theme:create <id>`.

Placeholders replaced by the generator:
- `__THEME_ID__`
- `__THEME_CONST__`
- `__THEME_LABEL__`
- `__THEME_DESCRIPTION__`
- `__SWATCH_LIGHT__`
- `__SWATCH_DARK__`

Prefer the generator instead of manual copy:

```bash
bun run theme:create my-theme --label "My Theme"
```

After generation, edit only color values in `light.css` and `dark.css`, then run `bun run test:themes`.
