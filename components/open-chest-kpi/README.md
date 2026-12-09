# Open Chest KPI

A KPI pill for React with a heart that beats faster for higher values while the number rolls to its new value.

[Live demo](https://maito.dev/components/open-chest-kpi) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/open-chest-kpi.json
```

By hand: copy this folder to `components/maito/open-chest-kpi/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { OpenChestKpi } from "@/components/maito/open-chest-kpi/OpenChestKpi";

<OpenChestKpi />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `OpenChestKpiSize` | `"hero"` | "hero", "compact" | Large pill or a smaller one for grids. One of: hero, compact. |
| `value` | Value | `number` | `1340` | 0–3000 | Current value. 0 flatlines the heart. From 0 to 3000. |
| `max` | Max | `number` | `3000` | 500–10000 | Value at which the heart beats fastest. From 500 to 10000. |
| `title` | Title | `string` | `"Online now"` | up to 20 characters | Short label above the number. Up to 20 characters. |
| `unit` | Unit | `string` | `"users"` | up to 10 characters | Small text after the number. Up to 10 characters. |
| `className` | — | `string` | `""` | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
