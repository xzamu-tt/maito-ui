# Week Strip

A seven-day picker for React where an aurora pill springs to the selected day and can be dragged across the week.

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
| `onDayChange` | — | `(day: number) => void` | — | — | Called when a click, a key or a drag selects a different day. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
