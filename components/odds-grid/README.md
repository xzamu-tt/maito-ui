# Odds Grid

A pictogram grid for React: 10, 20 or 100 round pieces that fill to show a share, set by drag, tap or keyboard.

[Live demo](https://maito.dev/components/odds-grid) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/odds-grid.json
```

By hand: copy this folder to `components/maito/odds-grid/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { OddsGrid } from "@/components/maito/odds-grid/OddsGrid";

<OddsGrid />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Grid size | `OddsGridSize` | `"20"` | "10", "20", "100" | How many pieces the grid shows; the share stays the same. One of: 10, 20, 100. |
| `count` | Filled pieces | `number` | `7` | 0–100 | Sets how many pieces are filled, up to the grid size. From 0 to 100. |
| `className` | — | `string` | `""` | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
