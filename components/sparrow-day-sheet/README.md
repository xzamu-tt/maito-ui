# Sparrow Day Sheet

A tear-off day sheet for React: tap to rip the date away and reveal the next day, or lay the previous one back.

[Live demo](https://maito.dev/components/sparrow-day-sheet) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/sparrow-day-sheet.json
```

By hand: copy this folder to `components/maito/sparrow-day-sheet/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { SparrowDaySheet } from "@/components/maito/sparrow-day-sheet/SparrowDaySheet";

<SparrowDaySheet />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `step` | Step | `DayStep` | `"day"` | "day", "week" | How far a tap or an arrow key moves. One of: day, week. |
| `offset` | Offset | `number` | `0` | -14–14 | Days from today on the top sheet. From -14 to 14. |
| `className` | — | `string` | — | — |  |
| `onOffsetChange` | — | `(offset: number) => void` | — | — |  |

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
