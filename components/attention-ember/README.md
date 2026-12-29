# Attention Ember

A waiting queue for React where an accent marker sits on the most urgent row and springs to the next one when you mark it done.

[Live demo](https://maito.dev/components/attention-ember) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/attention-ember.json
```

By hand: copy this folder to `components/maito/attention-ember/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { AttentionEmber } from "@/components/maito/attention-ember/AttentionEmber";

<AttentionEmber />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `count` | Waiting | `number` | `4` | 1–5 | How many requests are in the queue. From 1 to 5. |
| `reset` | Refill | `number` | `0` | counter, +1 per press | Bring every request back. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |
| `items` | — | `WaitingItem[]` | — | — |  |
| `onResolve` | — | `(title: string) => void` | — | — | Called with the title of an item when it is marked done. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
