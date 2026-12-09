# Monogram Tile

A monogram tile for React whose letter fills with purple liquid, one springy step per press.

[Live demo](https://maito.dev/components/monogram-tile) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/monogram-tile.json
```

By hand: copy this folder to `components/maito/monogram-tile/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { MonogramTile } from "@/components/maito/monogram-tile/MonogramTile";

<MonogramTile />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `mono` | Letters | `string` | `"P"` | up to 2 characters | One or two letters drawn on the tile. Up to 2 characters. |
| `size` | Size | `number` | `72` | 32–160 px | Edge of the tile. From 32 px to 160 px. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
