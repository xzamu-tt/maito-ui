# Cycle Coil

A coil slider for React: one loop per cycle and a marker that rolls through the loops to the cycle you pick.

[Live demo](https://maito.dev/components/cycle-coil) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/cycle-coil.json
```

By hand: copy this folder to `components/maito/cycle-coil/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { CycleCoil } from "@/components/maito/cycle-coil/CycleCoil";

<CycleCoil />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `cycles` | Cycles | `number` | `12` | 4–12 | Number of loops in the coil. From 4 to 12. |
| `value` | Value | `number` | `8` | 1–12 | Selected cycle, counted from 1. From 1 to 12. |
| `label` | Label | `string` | `"Cycle"` | up to 24 characters | Accessible name of the slider. Up to 24 characters. |
| `className` | — | `string` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
