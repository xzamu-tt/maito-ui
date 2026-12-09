# Step Ring

A segmented progress ring for React where each step springs into an aurora fill and the percentage in the middle rolls to the new value.

[Live demo](https://maito.dev/components/wrench-ring) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/wrench-ring.json
```

By hand: copy this folder to `components/maito/wrench-ring/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { WrenchRing } from "@/components/maito/wrench-ring/WrenchRing";

<WrenchRing />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `total` | Steps | `number` | `8` | 2–12 | How many segments the ring has. From 2 to 12. |
| `value` | Done | `number` | `3` | 0–12 | How many steps are finished. From 0 to 12. |
| `ariaLabel` | — | `string` | `"Progress"` | — |  |
| `onChange` | — | `(value: number) => void` | — | — | Called when a click or key press changes the finished steps. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
