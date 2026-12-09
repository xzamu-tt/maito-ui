# Warp Metric

A metric readout for React whose digits roll to each new value with a small dip, an overshoot and a brief aurora line.

[Live demo](https://maito.dev/components/warp-metric) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/warp-metric.json
```

By hand: copy this folder to `components/maito/warp-metric/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { WarpMetric } from "@/components/maito/warp-metric/WarpMetric";

<WarpMetric />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `value` | Value | `number` | `1280` | 0–6000 | Current value; the digits roll to it. From 0 to 6000. |
| `label` | Label | `string` | `"Traffic"` | up to 20 characters | Short label above the number. Up to 20 characters. |
| `unit` | Unit | `string` | `"req/s"` | up to 10 characters | Unit after the number. Up to 10 characters. |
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
