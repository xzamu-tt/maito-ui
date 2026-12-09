# Annotated Line Chart

A line chart for React whose marker springs along the curve to the day under the pointer while its value rolls.

[Live demo](https://maito.dev/components/annotated-line-chart) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/annotated-line-chart.json
```

By hand: copy this folder to `components/maito/annotated-line-chart/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { AnnotatedLineChart } from "@/components/maito/annotated-line-chart/AnnotatedLineChart";

<AnnotatedLineChart />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `range` | Range | `AnnotatedLineChartRange` | `"week"` | "week", "month" | Seven days or thirty days. One of: week, month. |
| `label` | Label | `string` | `"Visits"` | up to 16 characters | Metric name shown in the value pill. Up to 16 characters. |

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
