# Lucky Pick

A random draw board for React: press it and a ring hops across lettered tokens, slows down and lands on the winner.

[Live demo](https://maito.dev/components/lucky-pick) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/lucky-pick.json
```

By hand: copy this folder to `components/maito/lucky-pick/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { LuckyPick } from "@/components/maito/lucky-pick/LuckyPick";

<LuckyPick />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `mode` | Picks | `LuckyMode` | `"one"` | "one", "many" | Pick one winner or three winners per draw. One of: one, many. |
| `tokens` | Tokens | `number` | `12` | 3–24 | How many tokens are on the board. From 3 to 24. |
| `pick` | Pick | `number` | `0` | counter, +1 per press | Run one random draw. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |
| `onPick` | — | `(names: string[]) => void` | — | — | Called with the names that were picked. |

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
