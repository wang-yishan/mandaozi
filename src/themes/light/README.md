# Light Theme (`light`)

Default Mandaozi light palette. **This is the preserved original light theme** (moved here during the theme-system refactor; values were not deleted).

## Identity

- **ID:** `light`
- **Label:** Terang
- **Mode:** Light
- **Character:** Clean indigo/violet on cool off-white

## App Tokens

| Token | Value | Usage |
|---|---|---|
| `--bg` | `#f5f7fb` | Page background |
| `--surface` | `#ffffff` | Cards, panels, elevated surfaces |
| `--surface-elevated` | `#ffffff` | Higher-elevation surface |
| `--ink` | `#182033` | Primary text |
| `--muted` | `#64748b` | Secondary text, icons |
| `--line` | `#e3e8f2` | Borders, dividers |
| `--primary` | `#4f46e5` | Brand/action color (indigo) |
| `--primary-strong` | `#4338ca` | Hover/active primary |
| `--primary-soft` | `#eef2ff` | Soft primary background |
| `--accent` | `#7c3aed` | Secondary accent (violet) |
| `--accent-soft` | `#f3e8ff` | Soft accent background |
| `--vermillion` | `#e45e4f` | Warm highlight / legacy accent |
| `--bar` | `#e8edf5` | Subtle bar/track fill |
| `--chart-track` | `#e8edf5` | Chart track |
| `--input` | `#ffffff` | Input background |
| `--input-border` | `#dbe3ee` | Input border |
| `--nav` | `rgba(245,247,251,0.88)` | Nav/shell blur background |
| `--sidebar` | `#f8faff` | Sidebar background |
| `--success` / `--success-bg` | `#16a34a` / `#ecfdf3` | Success state |
| `--warning` / `--warning-bg` | `#d97706` / `#fff7ed` | Warning state |
| `--danger` / `--danger-bg` | `#dc2626` / `#fef2f2` | Danger state |
| `--shadow-sm` | `0 1px 2px rgba(15,23,42,0.04)` | Small shadow |
| `--shadow` | `0 10px 30px rgba(79,70,229,0.08)` | Brand shadow |
| `--shadow-card` | `0 1px 2px rgba(15,23,42,0.04), 0 8px 24px rgba(15,23,42,0.04)` | Card shadow |
| `--radius-card` | `20px` | Card radius |
| `--focus-ring` | `0 0 0 3px rgba(79,70,229,0.28)` | Focus ring |

## shadcn/ui Tokens

Mapped to the same brand (background/foreground/card/border/ring/sidebar/chart) so shadcn primitives match the app palette. See `tokens.css` for the full list.

## Notes

- Source of truth: `tokens.css` in this folder.
- Do not hardcode these values in components; use `var(--token)`.
