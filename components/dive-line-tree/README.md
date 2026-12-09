# Dive Line Tree

A React tree of agents and subtasks as pills hanging on lines; click a node and its subtree reels up into it behind a +N count.

[Live demo](https://maito.dev/components/dive-line-tree) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/dive-line-tree.json
```

By hand: copy this folder to `components/maito/dive-line-tree/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { DiveLineTree } from "@/components/maito/dive-line-tree/DiveLineTree";

<DiveLineTree />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `task` | Task | `string` | `"Prepare the quarterly report"` | up to 40 characters | The lead task at the top of the tree. Up to 40 characters. |
| `agents` | — | `DiveAgent[]` | — | — |  |
| `className` | — | `string` | — | — |  |
| `label` | — | `string` | `"Agent tree"` | — |  |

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
