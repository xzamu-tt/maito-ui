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
| `color` | Ink | `string` | `"#111111"` | #rrggbb | Ink color of the tiles. A hex color. |
| `people` | — | `string[]` | — | — | Names to cycle through; each name draws its own tile pattern. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
