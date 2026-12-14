# Dark Theme (`dark`)

Default Mandaozi dark palette. **This is the preserved original dark theme** (moved here during the theme-system refactor; values were not deleted).

## Identity

- **ID:** `dark`
- **Label:** Gelap
- **Mode:** Dark
- **Character:** Deep navy with indigo/violet accents

## App Tokens

| Token | Value | Usage |
|---|---|---|
| `--bg` | `#0f1728` | Page background |
| `--surface` | `#18233b` | Cards, panels |
| `--surface-elevated` | `#1d2a46` | Higher-elevation surface |
| `--ink` | `#eef2ff` | Primary text |
| `--muted` | `#a8b3cf` | Secondary text, icons |
| `--line` | `#283650` | Borders, dividers |
| `--primary` | `#818cf8` | Brand/action color (light indigo) |
| `--primary-strong` | `#a5b4fc` | Hover/active primary |
| `--primary-soft` | `rgba(129,140,248,0.18)` | Soft primary background |
| `--accent` | `#c084fc` | Secondary accent (violet) |
| `--accent-soft` | `rgba(192,132,252,0.18)` | Soft accent background |
| `--vermillion` | `#f07a6a` | Warm highlight / legacy accent |
| `--bar` | `#24324a` | Subtle bar/track fill |
| `--chart-track` | `#24324a` | Chart track |
| `--input` | `#18233b` | Input background |
| `--input-border` | `#334766` | Input border |
| `--nav` | `rgba(15,23,40,0.88)` | Nav/shell blur background |
| `--sidebar` | `#121c31` | Sidebar background |
| `--success` / `--success-bg` | `#4ade80` / `rgba(74,222,128,0.14)` | Success state |
| `--warning` / `--warning-bg` | `#fbbf24` / `rgba(251,191,36,0.14)` | Warning state |
| `--danger` / `--danger-bg` | `#f87171` / `rgba(248,113,113,0.14)` | Danger state |
| `--shadow-sm` | `0 1px 2px rgba(0,0,0,0.2)` | Small shadow |
| `--shadow` | `0 12px 30px rgba(0,0,0,0.28)` | Brand shadow |
| `--shadow-card` | `0 1px 2px rgba(0,0,0,0.2), 0 12px 28px rgba(0,0,0,0.22)` | Card shadow |
| `--radius-card` | `20px` | Card radius |
| `--focus-ring` | `0 0 0 3px rgba(129,140,248,0.35)` | Focus ring |

## shadcn/ui Tokens

Mapped to the same dark brand palette. See `tokens.css` for the full list.

## Notes

- Source of truth: `tokens.css` in this folder.
- Do not hardcode these values in components; use `var(--token)`.
