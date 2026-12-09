# Tile Avatar

A generated avatar for React built from mirrored 45 degree tiles, seeded by a name, that swaps its tiles with a quarter turn on press.

[Live demo](https://maito.dev/components/tile-avatar) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/tile-avatar.json
```

By hand: copy this folder to `components/maito/tile-avatar/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { TileAvatar } from "@/components/maito/tile-avatar/TileAvatar";

<TileAvatar />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `shape` | Shape | `"square" \| "column"` | `"square"` | "square", "column" | Square of three rows or a column of five. One of: square, column. |
| `selected` | Name | `number` | `0` | 0–7 | Index of the shown name, starting at 0. From 0 to 7. |
| `color` | Ink | `string` | `"#121016"` | #rrggbb | Ink color of the tiles. A hex color. |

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
