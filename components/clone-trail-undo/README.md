# Clone Trail Undo

An undo history for React drawn as one row of isometric cubes, with a draggable present cube that hops between steps.

[Live demo](https://maito.dev/components/clone-trail-undo) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/clone-trail-undo.json
```

By hand: copy this folder to `components/maito/clone-trail-undo/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { CloneTrailUndo } from "@/components/maito/clone-trail-undo/CloneTrailUndo";

<CloneTrailUndo />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `steps` | Steps | `number` | `7` | 1–12 | Edits already in the history when it mounts. From 1 to 12. |
| `add` | Add | `number` | `0` | counter, +1 per press | Records a new edit. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
