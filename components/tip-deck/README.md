# Tip Deck

A stack of tip cards for React: throw the top card away with a swipe or the Got it button, and the next one springs up.

[Live demo](https://maito.dev/components/tip-deck) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/tip-deck.json
```

By hand: copy this folder to `components/maito/tip-deck/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { TipDeck } from "@/components/maito/tip-deck/TipDeck";

<TipDeck />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `count` | Tips | `number` | `5` | 0–9 | Tips in the deck on first render. From 0 to 9. |
| `add` | Add | `number` | `0` | counter, +1 per press | Adds a tip at the back. A counter. Each increase runs the action once. |
| `remove` | Remove | `number` | `0` | counter, +1 per press | Removes the last tip. A counter. Each increase runs the action once. |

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
