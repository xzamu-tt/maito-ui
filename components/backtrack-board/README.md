# Backtrack Board

An undo and redo history for React as one track of stops: a marker hops to the step you are on.

[Live demo](https://maito.dev/components/backtrack-board) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/backtrack-board.json
```

By hand: copy this folder to `components/maito/backtrack-board/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { BacktrackBoard } from "@/components/maito/backtrack-board/BacktrackBoard";

<BacktrackBoard />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `shortcuts` | Shortcuts | `boolean` | `true` | true / false | Listen for Ctrl or Cmd with Z, Shift+Z and Y. True or false. |
| `className` | — | `string` | — | — |  |
| `defaultIndex` | — | `number` | `7` | — |  |
| `index` | — | `number` | — | — | Steps applied: 0 is the start, steps.length is the newest step. |
| `onIndexChange` | — | `(index: number) => void` | — | — |  |
| `steps` | — | `BacktrackStep[]` | — | — | History, oldest first. |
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
