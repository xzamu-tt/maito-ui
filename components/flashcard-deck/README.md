# Flashcard Deck

A single flashcard for React that flips on tap and is thrown right for known or left for again, with real release velocity.

[Live demo](https://maito.dev/components/flashcard-deck) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/flashcard-deck.json
```

By hand: copy this folder to `components/maito/flashcard-deck/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { FlashcardDeck } from "@/components/maito/flashcard-deck/FlashcardDeck";

<FlashcardDeck />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `front` | Front | `FlashcardDeckFront` | `"term"` | "term", "definition" | Which side faces up first. One of: term, definition. |
| `count` | Cards | `number` | `7` | 3–7 | How many cards to review. From 3 to 7. |
| `reset` | Restart | `number` | `0` | counter, +1 per press | Start the deck over. A counter. Each increase runs the action once. |
| `cards` | — | `Flashcard[]` | — | — |  |
| `className` | — | `string` | — | — |  |
| `onFinish` | — | `(known: number, total: number) => void` | — | — | Called when the last card is answered, with the number known. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
