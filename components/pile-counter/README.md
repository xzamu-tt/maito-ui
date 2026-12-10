# Pile Counter

A counter button for React that drops one layer onto a pile per press, rolls its number and lights the goal layer.

[Live demo](https://maito.dev/components/pile-counter) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/pile-counter.json
```

By hand: copy this folder to `components/maito/pile-counter/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { PileCounter } from "@/components/maito/pile-counter/PileCounter";

<PileCounter />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `count` | Layers | `number` | `17` | 0–24 | How many layers are in the pile. From 0 to 24. |
| `goal` | Goal | `number` | `20` | 5–24 | Layer that takes the accent gradient when reached. From 5 to 24. |
| `className` | — | `string` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
