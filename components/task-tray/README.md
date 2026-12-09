# Task Tray

A pill of task progress rings for React: press a ring to pause or resume it, and it springs into a check when it finishes.

[Live demo](https://maito.dev/components/task-tray) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/task-tray.json
```

By hand: copy this folder to `components/maito/task-tray/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { TaskTray } from "@/components/maito/task-tray/TaskTray";

<TaskTray />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `TaskTraySize` | `"regular"` | "regular", "compact" | Regular tray, or a compact one with smaller rings. One of: regular, compact. |
| `count` | Tasks | `number` | `5` | 0–6 | How many rings the tray holds. From 0 to 6. |
| `restart` | Restart | `number` | `0` | counter, +1 per press | Puts every task back to its starting progress. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |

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
