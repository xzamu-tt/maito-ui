# Die-Cut Sticker

A discount sticker for React that is die-cut around its own numbers, presses on with a squash and peels off when pressed.

[Live demo](https://maito.dev/components/die-cut-sticker) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/die-cut-sticker.json
```

By hand: copy this folder to `components/maito/die-cut-sticker/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { DieCutSticker } from "@/components/maito/die-cut-sticker/DieCutSticker";

<DieCutSticker />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `StickerSize` | `"m"` | "s", "m", "l" | Height of the sticker. One of: s, m, l. |
| `discount` | Discount | `number` | `30` | 5–70 | Percent off shown on the sticker. From 5 to 70. |
| `restick` | Stick again | `number` | `0` | counter, +1 per press | Put the sticker back after it was peeled off. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
