# Calm Bubble

A do-not-disturb bubble for React: while calm is on, each new notice falls as a drop, slides off the curve and rolls the count.

[Live demo](https://maito.dev/components/calm-bubble) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/calm-bubble.json
```

By hand: copy this folder to `components/maito/calm-bubble/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { CalmBubble } from "@/components/maito/calm-bubble/CalmBubble";

<CalmBubble />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `calm` | Calm mode | `boolean` | `true` | true / false | Hold new notices instead of showing them. True or false. |
| `notify` | Notice | `number` | `0` | counter, +1 per press | Drop one simulated notice. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |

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
