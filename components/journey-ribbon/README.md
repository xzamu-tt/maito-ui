# Journey Ribbon

A journey ribbon for React: press a station and a ribbon draws the move to it, straight forward or in an arc for a step back.

[Live demo](https://maito.dev/components/journey-ribbon) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/journey-ribbon.json
```

By hand: copy this folder to `components/maito/journey-ribbon/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { JourneyRibbon } from "@/components/maito/journey-ribbon/JourneyRibbon";

<JourneyRibbon />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `JourneySize` | `"wide"` | "wide", "compact" | Wide or compact ribbon. One of: wide, compact. |
| `advance` | Move forward | `number` | `0` | counter, +1 per press | Moves the item one station forward. A counter. Each increase runs the action once. |
| `back` | Move back | `number` | `0` | counter, +1 per press | Sends the item one station back. A counter. Each increase runs the action once. |
| `reset` | Restart | `number` | `0` | counter, +1 per press | Starts the journey over and draws it again. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
