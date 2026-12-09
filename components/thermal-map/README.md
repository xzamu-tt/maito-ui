# Thermal Map

A dotted world map for React where each region heats the dots around it, and selecting a region sends a ripple out from it.

[Live demo](https://maito.dev/components/thermal-map) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/thermal-map.json
```

By hand: copy this folder to `components/maito/thermal-map/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ThermalMap } from "@/components/maito/thermal-map/ThermalMap";

<ThermalMap />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `mode` | Mode | `ThermalMode` | `"field"` | "field", "spots" | Spread the heat into a glow or keep it in tight spots. One of: field, spots. |
| `format` | — | `(n: number) => string` | — | — | Formats every number shown. |
| `onSelect` | — | `(point: ThermalPoint) => void` | — | — | Called on click, Enter or Space over a region. |
| `points` | — | `ThermalPoint[]` | — | — | Regions and their values. Defaults to a set of sample cities. |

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
