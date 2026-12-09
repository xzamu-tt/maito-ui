# Index Rearranger

A drag-to-rank grid for React where each item is an isometric block whose height and number show its priority.

[Live demo](https://maito.dev/components/index-rearranger) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/index-rearranger.json
```

By hand: copy this folder to `components/maito/index-rearranger/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { IndexRearranger } from "@/components/maito/index-rearranger/IndexRearranger";

<IndexRearranger />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Grid | `"3x3" \| "4x4"` | `"3x3"` | "3x3", "4x4" | Grid of 3 × 3 or 4 × 4 slots. One of: 3x3, 4x4. |
| `shuffle` | Shuffle | `number` | `0` | counter, +1 per press | Shuffles the blocks into a random order. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
