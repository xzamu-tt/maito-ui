# Facet Heatmap

An activity heatmap for React made of faceted pyramid tiles, where the tile you point at dips and springs out of the wall.

[Live demo](https://maito.dev/components/facet-heatmap) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/facet-heatmap.json
```

By hand: copy this folder to `components/maito/facet-heatmap/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { FacetHeatmap } from "@/components/maito/facet-heatmap/FacetHeatmap";

<FacetHeatmap />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `weeks` | Weeks | `number` | `12` | 4–26 | Number of weeks, one column each. From 4 to 26. |
| `tilt` | Tilt | `boolean` | `true` | true / false | Tilts the wall toward the pointer. True or false. |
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
