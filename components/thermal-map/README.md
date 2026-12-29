# Thermal Map

A dotted world heat map for React: tap or slide to pick a region, read its value above the map and watch a ripple run out.

[Live demo](https://maito.dev/components/thermal-map) · Press interaction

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
| `onSelect` | — | `(point: ThermalPoint) => void` | — | — | Called on tap, click, Enter or Space on a region. |
| `points` | — | `ThermalPoint[]` | — | — | Regions and their values. Defaults to a set of sample cities. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
