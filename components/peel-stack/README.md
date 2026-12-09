# Peel Stack

A stack of numbered discs for React; fling the top one sideways and the next springs up to take its place.

[Live demo](https://maito.dev/components/peel-stack) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/peel-stack.json
```

By hand: copy this folder to `components/maito/peel-stack/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { PeelStack } from "@/components/maito/peel-stack/PeelStack";

<PeelStack />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `count` | Discs | `number` | `12` | 0–16 | Discs in the stack at the start. From 0 to 16. |
| `approve` | Fling | `number` | `0` | counter, +1 per press | Fling the top disc to the right. A counter. Each increase runs the action once. |
| `undo` | Bring back | `number` | `0` | counter, +1 per press | Return the last disc to the top. A counter. Each increase runs the action once. |
| `className` | — | `string` | `""` | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
