# Unboxing Progress

A three-step progress indicator for React: three segments fill in turn, the step number rolls, and the tile lands with an aurora finish.

[Live demo](https://maito.dev/components/unboxing-progress) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/unboxing-progress.json
```

By hand: copy this folder to `components/maito/unboxing-progress/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { UnboxingProgress } from "@/components/maito/unboxing-progress/UnboxingProgress";

<UnboxingProgress />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `"inline" \| "card" \| "hero"` | `"card"` | "inline", "card", "hero" | Small inline pill, a card, or a large hero. One of: inline, card, hero. |
| `label` | Label | `string` | `"Annual Report"` | up to 16 characters | Name of the job. Up to 16 characters. |
| `restart` | Restart | `number` | `0` | counter, +1 per press | Runs the three steps again. A counter. Each increase runs the action once. |
| `fail` | Fail | `number` | `0` | counter, +1 per press | Fails the current run. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |
| `onDone` | — | `() => void` | — | — | Called when the third step ends. |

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
