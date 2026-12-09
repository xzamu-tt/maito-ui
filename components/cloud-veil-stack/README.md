# Cloud Veil Stack

A stacked card carousel for React: tap, fling or use the arrow keys and the front card winds up, flies off and the rest spring forward one by one.

[Live demo](https://maito.dev/components/cloud-veil-stack) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/cloud-veil-stack.json
```

By hand: copy this folder to `components/maito/cloud-veil-stack/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { CloudVeilStack } from "@/components/maito/cloud-veil-stack/CloudVeilStack";

<CloudVeilStack />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `variant` | Shape | `CloudVeilVariant` | `"portrait"` | "portrait", "wide", "compact" | Portrait, wide or compact card. One of: portrait, wide, compact. |
| `next` | Next | `number` | `0` | counter, +1 per press | Move to the next card. A counter. Each increase runs the action once. |
| `ariaLabel` | — | `string` | `"Card stack"` | — |  |
| `items` | — | `VeilItem[]` | — | — |  |
| `onChange` | — | `(index: number) => void` | — | — |  |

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
