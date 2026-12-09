# Signal Text

A message for React hidden inside a faint weave of words: press the surface and the next phrase lights up word by word.

[Live demo](https://maito.dev/components/signal-text) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/signal-text.json
```

By hand: copy this folder to `components/maito/signal-text/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { SignalText } from "@/components/maito/signal-text/SignalText";

<SignalText />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `prev` | Previous | `number` | `0` | counter, +1 per press | Shows the previous phrase. A counter. Each increase runs the action once. |
| `next` | Next | `number` | `0` | counter, +1 per press | Shows the next phrase. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |
| `label` | — | `string` | `"Next message"` | — | Accessible name of the button. |
| `phrases` | — | `string[]` | — | — | Phrases that rotate; each one is split into words that light up inside the text weave. |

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
