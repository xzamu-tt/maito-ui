# Variant Tile Picker

A grid of tiles for React to pick one variant, with a single aurora ring that springs from the old tile to the new one.

[Live demo](https://maito.dev/components/variant-tile-picker) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/variant-tile-picker.json
```

By hand: copy this folder to `components/maito/variant-tile-picker/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { VariantTilePicker } from "@/components/maito/variant-tile-picker/VariantTilePicker";

<VariantTilePicker />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `shape` | Shape | `TileShape` | `"squircle"` | "squircle", "round" | Tiles as rounded squares or as circles. One of: squircle, round. |
| `variant` | Variant | `number` | `1` | 1–6 | Chosen variant, from the first (1) to the sixth (6). From 1 to 6. |
| `className` | — | `string` | — | — |  |
| `onChange` | — | `(index: number, variant: TileVariant) => void` | — | — | Called when a variant is chosen. |
| `variants` | — | `TileVariant[]` | — | — | Variants to show. Defaults to six sizes. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
