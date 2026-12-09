# Stamp Streak

A daily streak grid for React where each day is a round button that takes an aurora seal with a stamped landing.

[Live demo](https://maito.dev/components/stamp-streak) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/stamp-streak.json
```

By hand: copy this folder to `components/maito/stamp-streak/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { StampStreak } from "@/components/maito/stamp-streak/StampStreak";

<StampStreak />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `period` | Period | `StampStreakPeriod` | `"fortnight"` | "fortnight", "month" | Two weeks or four weeks of days. One of: fortnight, month. |
| `streak` | Streak | `number` | `8` | 0–13 | Days in a row stamped before today. From 0 to 13. |
| `className` | — | `string` | — | — |  |
| `onChange` | — | `(streak: number) => void` | — | — | Called with the current streak when a day is stamped or cleared. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
