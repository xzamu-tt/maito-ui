# Baseline Line

A line chart for React with a marker you drag along the curve; it springs to the nearest point and a pill rolls to its value.

[Live demo](https://maito.dev/components/baseline-line) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/baseline-line.json
```

By hand: copy this folder to `components/maito/baseline-line/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { BaselineLine } from "@/components/maito/baseline-line/BaselineLine";

<BaselineLine />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `defaultIndex` | Start point | `number` | `16` | 0–19 | Point the marker travels to. From 0 to 19. |
| `baseline` | Baseline | `number` | `0` | -1000–3000 | Value that splits the two line colors. From -1000 to 3000. |
| `label` | Label | `string` | `"Balance"` | up to 24 characters | Accessible name of the chart. Up to 24 characters. |
| `className` | — | `string` | — | — |  |
| `formatValue` | — | `(v: number) => string` | — | — |  |
| `values` | — | `number[]` | — | — | Values per point, left to right. |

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
