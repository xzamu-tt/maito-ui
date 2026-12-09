# Frame Break Chart

A bar chart for React with a draggable goal line: bars that beat the goal press against the line, punch through it and turn aurora above it.

[Live demo](https://maito.dev/components/frame-break-chart) · Slide interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/frame-break-chart.json
```

By hand: copy this folder to `components/maito/frame-break-chart/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { FrameBreakChart } from "@/components/maito/frame-break-chart/FrameBreakChart";

<FrameBreakChart />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `goal` | Goal | `number` | `100` | 92–124 | The line the bars must beat. From 92 to 124. |
| `replay` | Replay | `number` | `0` | counter, +1 per press | Plays the entrance again. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |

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
