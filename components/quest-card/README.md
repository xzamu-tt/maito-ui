# Quest Card

A quest card for React: press it to claim the reward, with rolling digits and a sprung check seal.

[Live demo](https://maito.dev/components/quest-card) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/quest-card.json
```

By hand: copy this folder to `components/maito/quest-card/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { QuestCard } from "@/components/maito/quest-card/QuestCard";

<QuestCard />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `reward` | Reward | `number` | `20` | 0–990 | Reward shown on the card. From 0 to 990. |
| `reset` | Reset | `number` | `0` | counter, +1 per press | Reopens the quest. A counter. Each increase runs the action once. |
| `title` | — | `string` | — | — | The quest's title. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
