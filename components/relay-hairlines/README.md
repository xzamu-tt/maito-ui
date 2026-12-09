# Relay Hairlines

A handoff tracker for React: each step is a hairline and one bead carries the task, hopping from line to line on a spring.

[Live demo](https://maito.dev/components/relay-hairlines) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/relay-hairlines.json
```

By hand: copy this folder to `components/maito/relay-hairlines/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { RelayHairlines } from "@/components/maito/relay-hairlines/RelayHairlines";

<RelayHairlines />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `"compact" \| "regular" \| "large"` | `"regular"` | "compact", "regular", "large" | Line height and bead size. One of: compact, regular, large. |
| `current` | Current step | `number` | `1` | 0–4 | Which line holds the task. The last value means delivered. From 0 to 4. |
| `progress` | Progress | `number` | `0.5` | 0–1 | How far the current step is. From 0 to 1. |
| `ariaLabel` | — | `string` | `"Task handoffs"` | — |  |
| `className` | — | `string` | — | — |  |
| `lanes` | — | `RelayLane[]` | — | — |  |
| `onOpen` | — | `(index: number) => void` | — | — | Called when a lane is chosen; the task also moves to it. |
| `style` | — | `CSSProperties` | — | — |  |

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
