# Color Loupe

A magnifying lens for React that shows any image or chart in gray and brings back its color only inside the lens.

[Live demo](https://maito.dev/components/color-loupe) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/color-loupe.json
```

By hand: copy this folder to `components/maito/color-loupe/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ColorLoupe } from "@/components/maito/color-loupe/ColorLoupe";

<ColorLoupe />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `"compact" \| "regular" \| "large"` | `"regular"` | "compact", "regular", "large" | Lens diameter. One of: compact, regular, large. |
| `zoom` | Zoom | `number` | `2` | 1.2–4 × | Magnification. From 1.2× to 4×. |
| `ariaLabel` | — | `string` | — | — |  |
| `children` | — | `string \| number \| bigint \| boolean \| ReactEle...` | — | — | What to inspect: an image, a chart, a map. Shown in gray outside the lens. |
| `className` | — | `string` | — | — |  |
| `restAt` | — | `{ x: number; y: number; }` | — | — | Where the lens waits while the pointer is away, from 0 to 1. Null hides it instead. |
| `style` | — | `CSSProperties` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
