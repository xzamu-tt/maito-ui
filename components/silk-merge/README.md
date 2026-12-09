# Silk Merge

A two-way branch picker for React: two ribbons twist around each other, and pulling one keeps it while the other peels away.

[Live demo](https://maito.dev/components/silk-merge) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/silk-merge.json
```

By hand: copy this folder to `components/maito/silk-merge/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { SilkMerge } from "@/components/maito/silk-merge/SilkMerge";

<SilkMerge />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `reset` | Reset | `number` | `0` | counter, +1 per press | Undo the choice. A counter. Each increase runs the action once. |
| `branches` | — | `[string, string]` | — | — | Names of the two branches, shown at the ribbon ends. |
| `className` | — | `string` | — | — |  |
| `onKeep` | — | `(index: number, side: 0 \| 1) => void` | — | — | Called with 0 and the kept side, 0 or 1. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
