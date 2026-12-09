# Stilt Chart

A five-value chart for React where each value stands on a pair of stilts, and the selected cap hops up and shows its number.

[Live demo](https://maito.dev/components/stilt-chart) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/stilt-chart.json
```

By hand: copy this folder to `components/maito/stilt-chart/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { StiltChart } from "@/components/maito/stilt-chart/StiltChart";

<StiltChart />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `selected` | Selected | `number` | `3` | 0–4 | Which value is selected, counted from the left. From 0 to 4. |
| `max` | Max | `number` | `14000` | 12000–20000 | Value at the tallest stilts. From 12000 to 20000. |
| `step` | Step | `number` | `500` | 100–1000 | How much the plus and minus keys change the value. From 100 to 1000. |
| `className` | — | `string` | — | — |  |
| `data` | — | `StiltRow[]` | — | — | Five rows. |
| `onChange` | — | `(index: number, value: number) => void` | — | — |  |
| `onSelect` | — | `(index: number) => void` | — | — |  |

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
