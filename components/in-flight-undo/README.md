# In Flight Undo

An undo button for React: pressing Send throws a ball along an arc that lasts the undo window, and pressing again catches it before it lands.

[Live demo](https://maito.dev/components/in-flight-undo) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/in-flight-undo.json
```

By hand: copy this folder to `components/maito/in-flight-undo/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { InFlightUndo } from "@/components/maito/in-flight-undo/InFlightUndo";

<InFlightUndo />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `send` | Launch | `number` | `0` | counter, +1 per press | Throw the ball. A counter. Each increase runs the action once. |
| `seconds` | Window | `number` | `6` | 3–10 | Seconds the flight lasts before the action is final. From 3 to 10. |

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
