# Graph Paper Planner

A React block on a cell grid that you stretch to set an estimate: its area is the value, and it springs onto whole cells on release.

[Live demo](https://maito.dev/components/graph-paper-planner) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/graph-paper-planner.json
```

By hand: copy this folder to `components/maito/graph-paper-planner/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { GraphPaperPlanner } from "@/components/maito/graph-paper-planner/GraphPaperPlanner";

<GraphPaperPlanner />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `cols` | Columns | `number` | `10` | 6–12 | Cells across the grid. From 6 to 12. |
| `rows` | Rows | `number` | `4` | 3–8 | Cells down the grid. From 3 to 8. |
| `unit` | Unit | `string` | `"h"` | up to 4 characters | What one cell is worth, like h, pts or d. Up to 4 characters. |
| `reset` | Reset | `number` | `0` | counter, +1 per press | Put the block back at its first size. A counter. Each increase runs the action once. |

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
