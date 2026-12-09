# Snap-Fit List

A reorderable card list for React where each card has a hole that clicks onto a socket on a rail.

[Live demo](https://maito.dev/components/snap-fit-kanban) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/snap-fit-kanban.json
```

By hand: copy this folder to `components/maito/snap-fit-kanban/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { SnapFitKanban } from "@/components/maito/snap-fit-kanban/SnapFitKanban";

<SnapFitKanban />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `density` | Density | `SnapFitKanbanDensity` | `"comfort"` | "comfort", "compact" | Roomy cards with the owner, or slim title-only cards. One of: comfort, compact. |
| `reset` | Reset order | `number` | `0` | counter, +1 per press | Puts every card back in its starting slot. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |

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
