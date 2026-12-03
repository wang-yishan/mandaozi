# Design Style Reference

Referensi warna dan style ini diambil dari [`src/app/globals.css`](./src/app/globals.css).

## 1. Font Variables

```css
--font-geist-sans: "Geist Variable", ui-sans-serif, system-ui, sans-serif;
--font-geist-mono: "Geist Mono Variable", ui-monospace, SFMono-Regular, monospace;
--font-noto-sans-sc: "Noto Sans SC Variable", "PingFang SC", "Microsoft YaHei", sans-serif;
```

Penggunaan:
- `--font-geist-sans`: font UI utama.
- `--font-geist-mono`: font monospace.
- `--font-noto-sans-sc`: font Hanzi/CJK (`.app-theme .hanzi`).

## 2. Base Theme Tokens (`:root`)

Token dasar/shadcn:

| Token | Value |
|---|---|
| `--background` | `oklch(1 0 0)` |
| `--foreground` | `oklch(0.145 0 0)` |
| `--card` | `oklch(1 0 0)` |
| `--card-foreground` | `oklch(0.145 0 0)` |
| `--popover` | `oklch(1 0 0)` |
| `--popover-foreground` | `oklch(0.145 0 0)` |
| `--primary` | `oklch(0.205 0 0)` |
| `--primary-foreground` | `oklch(0.985 0 0)` |
| `--secondary` | `oklch(0.97 0 0)` |
| `--secondary-foreground` | `oklch(0.205 0 0)` |
| `--muted` | `oklch(0.97 0 0)` |
| `--muted-foreground` | `oklch(0.556 0 0)` |
| `--accent` | `oklch(0.97 0 0)` |
| `--accent-foreground` | `oklch(0.205 0 0)` |
| `--destructive` | `oklch(0.577 0.245 27.325)` |
| `--border` | `oklch(0.922 0 0)` |
| `--input` | `oklch(0.922 0 0)` |
| `--ring` | `oklch(0.708 0 0)` |
| `--radius` | `0.625rem` |

Chart tokens:

| Token | Value |
|---|---|
| `--chart-1` | `oklch(0.87 0 0)` |
| `--chart-2` | `oklch(0.556 0 0)` |
| `--chart-3` | `oklch(0.439 0 0)` |
| `--chart-4` | `oklch(0.371 0 0)` |
| `--chart-5` | `oklch(0.269 0 0)` |

Sidebar tokens:

| Token | Value |
|---|---|
| `--sidebar` | `oklch(0.985 0 0)` |
| `--sidebar-foreground` | `oklch(0.145 0 0)` |
| `--sidebar-primary` | `oklch(0.205 0 0)` |
| `--sidebar-primary-foreground` | `oklch(0.985 0 0)` |
| `--sidebar-accent` | `oklch(0.97 0 0)` |
| `--sidebar-accent-foreground` | `oklch(0.205 0 0)` |
| `--sidebar-border` | `oklch(0.922 0 0)` |
| `--sidebar-ring` | `oklch(0.708 0 0)` |

## 3. Dark Base Tokens (`.dark`)

| Token | Value |
|---|---|
| `--background` | `oklch(0.145 0 0)` |
| `--foreground` | `oklch(0.985 0 0)` |
| `--card` | `oklch(0.205 0 0)` |
| `--card-foreground` | `oklch(0.985 0 0)` |
| `--popover` | `oklch(0.205 0 0)` |
| `--popover-foreground` | `oklch(0.985 0 0)` |
| `--primary` | `oklch(0.922 0 0)` |
| `--primary-foreground` | `oklch(0.205 0 0)` |
| `--secondary` | `oklch(0.269 0 0)` |
| `--secondary-foreground` | `oklch(0.985 0 0)` |
| `--muted` | `oklch(0.269 0 0)` |
| `--muted-foreground` | `oklch(0.708 0 0)` |
| `--accent` | `oklch(0.269 0 0)` |
| `--accent-foreground` | `oklch(0.985 0 0)` |
| `--destructive` | `oklch(0.704 0.191 22.216)` |
| `--border` | `oklch(1 0 0 / 10%)` |
| `--input` | `oklch(1 0 0 / 15%)` |
| `--ring` | `oklch(0.556 0 0)` |
| `--sidebar` | `oklch(0.205 0 0)` |
| `--sidebar-foreground` | `oklch(0.985 0 0)` |
| `--sidebar-primary` | `oklch(0.488 0.243 264.376)` |
| `--sidebar-primary-foreground` | `oklch(0.985 0 0)` |
| `--sidebar-accent` | `oklch(0.269 0 0)` |
| `--sidebar-accent-foreground` | `oklch(0.985 0 0)` |
| `--sidebar-border` | `oklch(1 0 0 / 10%)` |
| `--sidebar-ring` | `oklch(0.556 0 0)` |

## 4. App Theme Tokens (`.app-theme`)

Token utama untuk tampilan aplikasi Mandaozi (light).

| Token | Value | Keterangan |
|---|---|---|
| `--bg` | `#f5f7fb` | Background aplikasi |
| `--surface` | `#ffffff` | Surface/card |
| `--surface-elevated` | `#ffffff` | Surface elevated |
| `--ink` | `#182033` | Teks utama |
| `--muted` | `#64748b` | Teks sekunder |
| `--line` | `#e3e8f2` | Border/divider |
| `--primary` | `#4f46e5` | Warna primary |
| `--primary-strong` | `#4338ca` | Primary kuat/hover |
| `--primary-soft` | `#eef2ff` | Background tint primary |
| `--accent` | `#7c3aed` | Accent |
| `--accent-soft` | `#f3e8ff` | Background tint accent |
| `--vermillion` | `#e45e4f` | Aksen vermillion |
| `--bar` | `#e8edf5` | Track bar |
| `--chart-track` | `#e8edf5` | Track chart |
| `--input` | `#ffffff` | Background input |
| `--input-border` | `#dbe3ee` | Border input |
| `--nav` | `rgba(245, 247, 251, 0.88)` | Background nav |
| `--sidebar` | `#f8faff` | Background sidebar |
| `--success` | `#16a34a` | Success |
| `--success-bg` | `#ecfdf3` | Background success |
| `--warning` | `#d97706` | Warning |
| `--warning-bg` | `#fff7ed` | Background warning |
| `--danger` | `#dc2626` | Danger/error |
| `--danger-bg` | `#fef2f2` | Background danger |
| `--shadow-sm` | `0 1px 2px rgba(15, 23, 42, 0.04)` | Shadow kecil |
| `--shadow` | `0 10px 30px rgba(79, 70, 229, 0.08)` | Shadow utama |
| `--shadow-card` | `0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px rgba(15, 23, 42, 0.04)` | Shadow card |
| `--radius-card` | `20px` | Radius card |
| `--focus-ring` | `0 0 0 3px rgba(79, 70, 229, 0.28)` | Focus ring |

## 5. App Theme Dark Tokens (`.app-theme[data-theme="dark"]`)

| Token | Value |
|---|---|
| `--bg` | `#0f1728` |
| `--surface` | `#18233b` |
| `--surface-elevated` | `#1d2a46` |
| `--ink` | `#eef2ff` |
| `--muted` | `#a8b3cf` |
| `--line` | `#283650` |
| `--primary` | `#818cf8` |
| `--primary-strong` | `#a5b4fc` |
| `--primary-soft` | `rgba(129, 140, 248, 0.18)` |
| `--accent` | `#c084fc` |
| `--accent-soft` | `rgba(192, 132, 252, 0.18)` |
| `--vermillion` | `#f07a6a` |
| `--bar` | `#24324a` |
| `--chart-track` | `#24324a` |
| `--input` | `#18233b` |
| `--input-border` | `#334766` |
| `--nav` | `rgba(15, 23, 40, 0.88)` |
| `--sidebar` | `#121c31` |
| `--success` | `#4ade80` |
| `--success-bg` | `rgba(74, 222, 128, 0.14)` |
| `--warning` | `#fbbf24` |
| `--warning-bg` | `rgba(251, 191, 36, 0.14)` |
| `--danger` | `#f87171` |
| `--danger-bg` | `rgba(248, 113, 113, 0.14)` |
| `--shadow-sm` | `0 1px 2px rgba(0, 0, 0, 0.2)` |
| `--shadow` | `0 12px 30px rgba(0, 0, 0, 0.28)` |
| `--shadow-card` | `0 1px 2px rgba(0, 0, 0, 0.2), 0 12px 28px rgba(0, 0, 0, 0.22)` |
| `--focus-ring` | `0 0 0 3px rgba(129, 140, 248, 0.35)` |

## 6. Radius Mapping (`@theme inline`)

Radius diturunkan dari `--radius: 0.625rem`:

| Token | Value |
|---|---|
| `--radius-sm` | `calc(var(--radius) * 0.6)` |
| `--radius-md` | `calc(var(--radius) * 0.8)` |
| `--radius-lg` | `var(--radius)` |
| `--radius-xl` | `calc(var(--radius) * 1.4)` |
| `--radius-2xl` | `calc(var(--radius) * 1.8)` |
| `--radius-3xl` | `calc(var(--radius) * 2.2)` |
| `--radius-4xl` | `calc(var(--radius) * 2.6)` |

## 7. App Utility Classes (`.app-theme`)

### Text helpers
- `.hanzi`: `font-family: var(--font-noto-sans-sc);`
- `.pinyin`: `color: var(--muted); font-weight: 600;`

### Card
```css
.app-theme .card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 20px;
  box-shadow: 0 6px 22px rgba(32, 33, 36, 0.06);
}
```

### Chip
```css
.app-theme .chip {
  border: 1px solid var(--line);
  background: var(--surface);
  border-radius: 999px;
  padding: 8px 13px;
  font-size: 13px;
  font-weight: 800;
  color: var(--ink);
}
.app-theme .chip.active {
  background: var(--primary);
  color: #fff;
  border-color: var(--primary);
}
```

### Buttons
```css
.app-theme .btn-primary {
  background: var(--primary);
  color: #fff;
  border: 0;
  border-radius: 14px;
  padding: 14px 18px;
  font-weight: 900;
  font-size: 15px;
  min-height: 48px;
  width: 100%;
  box-shadow: 0 8px 20px rgba(200, 60, 60, 0.22);
}
.app-theme .btn-primary:active { transform: translateY(1px); }
.app-theme .btn-primary:disabled { opacity: 0.55; }

.app-theme .btn-ghost {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 12px 14px;
  font-weight: 800;
  min-height: 48px;
  color: var(--ink);
}
```

## 8. Animations

Keyframes yang didefinisikan di `globals.css`:

- `pop`: scale `0.92 -> 1`, `0.18s ease`.
- `floaty`: translateY `0 -> -6px -> 0`, `2.6s ease-in-out infinite`.
- `confetti`: translateY + scale, fade out.
- `pulseDot`: scale/opacity pulse.

Utility animation:
- `.app-theme .pop { animation: pop 0.18s ease; }`
- `.app-theme .floaty { animation: floaty 2.6s ease-in-out infinite; }`

## 9. Global Base Layer

```css
@layer base {
  * { @apply border-border outline-ring/50; }
  body { @apply bg-background text-foreground; }
  html { @apply font-sans; }
}
```

## 10. Catatan

- Global CSS memiliki dua lapisan token: token dasar/shadcn (`:root`, `.dark`) dan token app Mandaozi (`.app-theme`, `.app-theme[data-theme="dark"]`).
- Untuk UI app utama, gunakan token semantik `.app-theme` seperti `--bg`, `--surface`, `--ink`, `--muted`, `--primary`, `--line`, dll.
- Sumber utama: [`src/app/globals.css`](./src/app/globals.css).
