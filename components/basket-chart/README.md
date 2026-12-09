# Stacked Bars

A stacked bar chart for React whose picked bar dips, springs up and fills with an aurora gradient while a value pill glides to it.

[Live demo](https://maito.dev/components/basket-chart) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/basket-chart.json
```

By hand: copy this folder to `components/maito/basket-chart/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { BasketChart } from "@/components/maito/basket-chart/BasketChart";

<BasketChart />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `period` | Period | `BasketPeriod` | `"week"` | "week", "month" | Daily bars for a week or weekly bars for a month. One of: week, month. |
| `extra` | Extra orders | `number` | `0` | 0–12 | Orders added to the latest bar, one at a time to its smallest segment. From 0 to 12. |
| `ariaLabel` | — | `string` | `"Orders chart"` | — |  |
| `className` | — | `string` | `""` | — |  |
| `data` | — | `BasketData` | — | — |  |
| `series` | — | `BasketSeries[]` | — | — |  |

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
