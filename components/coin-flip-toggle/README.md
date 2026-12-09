# Coin Flip Toggle

A switch for React shaped like a thick 3D coin that flips on its edge between two faces, MXN and USD.

[Live demo](https://maito.dev/components/coin-flip-toggle) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/coin-flip-toggle.json
```

By hand: copy this folder to `components/maito/coin-flip-toggle/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { CoinFlipToggle } from "@/components/maito/coin-flip-toggle/CoinFlipToggle";

<CoinFlipToggle />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `flipped` | Second face | `boolean` | `false` | true / false | Turns the coin to its second face, USD. True or false. |
| `ariaLabel` | — | `string` | `"Currency"` | — |  |
| `className` | — | `string` | — | — |  |
| `onFlip` | — | `(unit: 0 \| 1) => void` | — | — | Called when the coin is flipped by the pointer or the keyboard. |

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
