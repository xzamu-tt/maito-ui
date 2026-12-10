# Reply Chips

Quick reply chips for React: pick one and it dips, springs to the center with an accent ring while the others fold away.

[Live demo](https://maito.dev/components/basket-replies) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/basket-replies.json
```

By hand: copy this folder to `components/maito/basket-replies/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { BasketReplies } from "@/components/maito/basket-replies/BasketReplies";

<BasketReplies />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `question` | Question | `BasketRepliesQuestion` | `"format"` | "format", "support" | Which set of suggested replies is offered. One of: format, support. |
| `options` | Replies | `number` | `3` | 2–4 | How many suggested replies are offered. From 2 to 4. |
| `replay` | Deal again | `number` | `0` | counter, +1 per press | Clears the reply and deals the chips again. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |
| `onReply` | — | `(reply: string) => void` | — | — | Called with the chosen reply. |
| `questions` | — | `Record<BasketRepliesQuestion, BasketRepliesSet>` | — | — | The question text and replies for each set. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
