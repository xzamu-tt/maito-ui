# Hanging Weight

A slider for React shaped as a weight hanging from a thread: drag it to set the value, let go and it swings to rest.

[Live demo](https://maito.dev/components/hanging-weight-grid) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/hanging-weight-grid.json
```

By hand: copy this folder to `components/maito/hanging-weight-grid/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { HangingWeightGrid } from "@/components/maito/hanging-weight-grid/HangingWeightGrid";

<HangingWeightGrid />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `value` | Value | `number` | `40` | 0–100 | The starting value; the thread length follows it. From 0 to 100. |
| `swing` | Swing | `boolean` | `true` | true / false | Pendulum sway after a release or a step. True or false. |
| `replay` | Replay | `number` | `0` | counter, +1 per press | Hang the weight again from the rail. A counter. Each increase runs the action once. |
| `onValueChange` | — | `(value: number) => void` | — | — |  |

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
