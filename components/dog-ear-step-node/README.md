# Dog-Ear Step Node

A step card for React with a folded corner you click or drag to peel open and mark the step.

[Live demo](https://maito.dev/components/dog-ear-step-node) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/dog-ear-step-node.json
```

By hand: copy this folder to `components/maito/dog-ear-step-node/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { DogEarStepNode } from "@/components/maito/dog-ear-step-node/DogEarStepNode";

<DogEarStepNode />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `StepNodeSize` | `"full"` | "full", "compact" | Full card with a kind line, or a compact card with only the title. One of: full, compact. |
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
