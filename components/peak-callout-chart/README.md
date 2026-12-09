# Peak Callout Chart

A daily line for React with one callout that rests on the peak, follows the pointer along the line and springs back when released.

[Live demo](https://maito.dev/components/peak-callout-chart) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/peak-callout-chart.json
```

By hand: copy this folder to `components/maito/peak-callout-chart/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { PeakCalloutChart } from "@/components/maito/peak-callout-chart/PeakCalloutChart";

<PeakCalloutChart />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `period` | Period | `PeakCalloutPeriod` | `"week"` | "week", "month" | Last 7 days or last 30 days. One of: week, month. |
| `bump` | Today | `number` | `0` | -9–21 | Raises or lowers today's value in steps of 140. From -9 to 21. |
| `replay` | Replay | `number` | `0` | counter, +1 per press | Plays the entry animation again. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |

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
