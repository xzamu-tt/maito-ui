# Tilted Card Wall

A grid of plain cards for React laid on a tilted 3D plane, where the card you choose stands up on its bottom edge and faces you.

[Live demo](https://maito.dev/components/tilted-card-wall) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/tilted-card-wall.json
```

By hand: copy this folder to `components/maito/tilted-card-wall/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { TiltedCardWall } from "@/components/maito/tilted-card-wall/TiltedCardWall";

<TiltedCardWall />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `count` | Cards | `number` | `12` | 4–20 | How many cards the wall holds. From 4 to 20. |
| `className` | — | `string` | `""` | — |  |
| `onSelect` | — | `(index: number) => void` | — | — | Called with the card index when a card is stood up. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
