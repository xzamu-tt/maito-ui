# Liquid Metric Mosaic

A React KPI grid where four white tiles are windows onto one aurora pool that springs behind the metric you pick.

[Live demo](https://maito.dev/components/liquid-metric-mosaic) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/liquid-metric-mosaic.json
```

By hand: copy this folder to `components/maito/liquid-metric-mosaic/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { LiquidMetricMosaic } from "@/components/maito/liquid-metric-mosaic/LiquidMetricMosaic";

<LiquidMetricMosaic />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `active` | Active | `number` | `1` | 0–3 | Active tile, starting at 0. From 0 to 3. |
| `bump` | Raise | `number` | `0` | counter, +1 per press | Raise the active metric by one step. A counter. Each increase runs the action once. |
| `metrics` | — | `MosaicMetric[]` | — | — |  |
| `onActiveChange` | — | `(index: number) => void` | — | — |  |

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
