# Answering Wall

A search field for React over a wall of tiles: misses shrink back, and the picked tile dips, springs out with an accent ring and sends a wave across the wall.

[Live demo](https://maito.dev/components/answering-wall) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/answering-wall.json
```

By hand: copy this folder to `components/maito/answering-wall/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { AnsweringWall } from "@/components/maito/answering-wall/AnsweringWall";

<AnsweringWall />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `query` | Search | `string` | `""` | up to 24 characters | Starting search text. Up to 24 characters. |
| `className` | — | `string` | — | — |  |
| `items` | — | `string[]` | — | — | Names on the tiles, up to 40. |
| `onPick` | — | `(name: string \| null) => void` | — | — | Called with the selected name, or null when it is released. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
