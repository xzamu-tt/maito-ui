# Riso Crop Picker

A crop region for React that you draw, move and resize by drag or keyboard, with a spring release and a size that rolls.

[Live demo](https://maito.dev/components/riso-crop-picker) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/riso-crop-picker.json
```

By hand: copy this folder to `components/maito/riso-crop-picker/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { RisoCropPicker } from "@/components/maito/riso-crop-picker/RisoCropPicker";

<RisoCropPicker />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `ratio` | Ratio | `"free" \| "16-9" \| "1-1"` | `"free"` | "free", "16-9", "1-1" | Free region, or locked to 16:9 or 1:1. One of: free, 16-9, 1-1. |
| `ariaLabel` | — | `string` | `"Crop region"` | — |  |
| `className` | — | `string` | — | — |  |
| `onChange` | — | `(region: Region) => void` | — | — | Called when a drag ends or a key changes the region, in CSS pixels. |
| `style` | — | `CSSProperties` | — | — |  |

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
