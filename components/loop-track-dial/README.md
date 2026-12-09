# Loop Track Dial

A circular arc slider for React: drag the thumb around a 270 degree track and the value rolls in the center.

[Live demo](https://maito.dev/components/loop-track-dial) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/loop-track-dial.json
```

By hand: copy this folder to `components/maito/loop-track-dial/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { LoopTrackDial } from "@/components/maito/loop-track-dial/LoopTrackDial";

<LoopTrackDial />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `step` | Step | `number` | `1` | 1–10 | Size of one step of the value. From 1 to 10. |
| `defaultValue` | — | `number` | `58` | — |  |
| `label` | — | `string` | `"Humidity"` | — |  |
| `max` | — | `number` | `100` | — |  |
| `min` | — | `number` | `0` | — |  |
| `onChange` | — | `(value: number) => void` | — | — |  |
| `unit` | — | `string` | `"%"` | — |  |
| `value` | — | `number` | — | — |  |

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
