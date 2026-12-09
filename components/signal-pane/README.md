# Signal Pane

A row of status lights in React; a light that turns slow or down springs to the front, grows and sharpens.

[Live demo](https://maito.dev/components/signal-pane) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/signal-pane.json
```

By hand: copy this folder to `components/maito/signal-pane/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { SignalPane } from "@/components/maito/signal-pane/SignalPane";

<SignalPane />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `scene` | State | `"calm" \| "busy" \| "outage"` | `"calm"` | "calm", "busy", "outage" | Simulated state of the whole system. One of: calm, busy, outage. |
| `count` | Signals | `number` | `9` | 3–12 | How many lights in the row. From 3 to 12. |
| `ping` | Ping | `number` | `0` | counter, +1 per press | Send a burst of activity to one signal. A counter. Each increase runs the action once. |
| `names` | — | `string[]` | — | — | Names of the signals, in order. |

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
