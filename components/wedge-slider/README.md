# Wedge Slider

A range slider for React where a dark wedge carries the value, leans with its speed and springs to rest when released.

[Live demo](https://maito.dev/components/wedge-slider) · Slide interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/wedge-slider.json
```

By hand: copy this folder to `components/maito/wedge-slider/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { WedgeSlider } from "@/components/maito/wedge-slider/WedgeSlider";

<WedgeSlider />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `mode` | Mode | `"free" \| "steps"` | `"free"` | "free", "steps" | Free moves by one; steps snaps to tens. One of: free, steps. |
| `value` | Value | `number` | `42` | 0–99 | Starting value of the wedge. From 0 to 99. |
| `onChange` | — | `(value: number) => void` | — | — | Called with the new value. |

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
