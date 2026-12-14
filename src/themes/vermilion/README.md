# Vermilion Theme (`vermilion`)

Custom theme inspired by Chinese vermilion red (朱红) with warm gold accents.

## Identity

- **ID:** `vermilion`
- **Label:** Merah China
- **Mode:** Light (warm)
- **Character:** Vermilion red primary, warm cream surfaces, gold accent

## App Tokens

| Token | Value | Usage |
|---|---|---|
| `--bg` | `#fff8f6` | Page background (warm blush) |
| `--surface` | `#ffffff` | Cards, panels |
| `--surface-elevated` | `#fffaf8` | Higher-elevation surface |
| `--ink` | `#2a1714` | Primary text (deep warm brown) |
| `--muted` | `#7a5c57` | Secondary text, icons |
| `--line` | `#f0dad4` | Borders, dividers |
| `--primary` | `#c8362a` | Brand/action color (vermilion red) |
| `--primary-strong` | `#a52820` | Hover/active primary |
| `--primary-soft` | `#fdeae7` | Soft primary background |
| `--accent` | `#c07a12` | Secondary accent (gold) |
| `--accent-soft` | `#fdf3e3` | Soft accent background |
| `--vermillion` | `#e45e4f` | Warm highlight / legacy accent |
| `--bar` | `#f5e6e2` | Subtle bar/track fill |
| `--chart-track` | `#f5e6e2` | Chart track |
| `--input` | `#ffffff` | Input background |
| `--input-border` | `#ead0c8` | Input border |
| `--nav` | `rgba(255,248,246,0.9)` | Nav/shell blur background |
| `--sidebar` | `#fff3f0` | Sidebar background |
| `--success` / `--success-bg` | `#16a34a` / `#ecfdf3` | Success state |
| `--warning` / `--warning-bg` | `#d97706` / `#fff7ed` | Warning state |
| `--danger` / `--danger-bg` | `#dc2626` / `#fef2f2` | Danger state |
| `--shadow-sm` | `0 1px 2px rgba(42,23,20,0.05)` | Small shadow |
| `--shadow` | `0 10px 30px rgba(200,54,42,0.1)` | Brand-tinted shadow |
| `--shadow-card` | `0 1px 2px rgba(42,23,20,0.04), 0 8px 24px rgba(200,54,42,0.06)` | Card shadow |
| `--radius-card` | `20px` | Card radius |
| `--focus-ring` | `0 0 0 3px rgba(200,54,42,0.28)` | Focus ring |

## shadcn/ui Tokens

Full shadcn token set aligned to the vermilion palette (background/foreground/card/border/ring/sidebar/chart). See `tokens.css`.

## Contrast notes

- Primary text `#2a1714` on background `#fff8f6` — high contrast.
- Muted text `#7a5c57` on background `#fff8f6` — readable secondary.
- Primary `#c8362a` on white — strong action color; use white (`--primary-foreground`) for text on primary fills.
- Focus ring uses primary at 28% opacity for visible keyboard focus.

## Notes

- Source of truth: `tokens.css` in this folder.
- Do not hardcode these values in components; use `var(--token)`.
