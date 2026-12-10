# Week Strip

A seven-day picker for React where an accent pill springs to the selected day and can be dragged across the week.

[Live demo](https://maito.dev/components/week-strip) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/week-strip.json
```

By hand: copy this folder to `components/maito/week-strip/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { WeekStrip } from "@/components/maito/week-strip/WeekStrip";

<WeekStrip />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `day` | Selected day | `number` | `3` | 1–7 | Which weekday is selected, from Monday to Sunday. From 1 to 7. |
| `className` | — | `string` | — | — |  |
| `dayLetters` | — | `string[]` | — | — | One-letter day labels shown in the strip, Monday first. |
| `dayNames` | — | `string[]` | — | — | Full day names, Monday first; read by screen readers. |
| `onDayChange` | — | `(day: number) => void` | — | — | Called when a click, a key or a drag selects a different day. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
