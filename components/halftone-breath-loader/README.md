# Halftone Breath Loader

A React progress loader: a small white plate of halftone dots that takes one breath each time progress moves, and turns aurora when done.

[Live demo](https://maito.dev/components/halftone-breath-loader) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/halftone-breath-loader.json
```

By hand: copy this folder to `components/maito/halftone-breath-loader/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { HalftoneBreathLoader } from "@/components/maito/halftone-breath-loader/HalftoneBreathLoader";

<HalftoneBreathLoader />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `shape` | Shape | `"square" \| "circle"` | `"square"` | "square", "circle" | Square plate or round disc. One of: square, circle. |
| `size` | Size | `"inline" \| "large" \| "standard"` | `"standard"` | "inline", "standard", "large" | Inline, standard or loading screen. One of: inline, standard, large. |
| `progress` | Progress | `number` | `0` | 0–1 | Share already loaded. Zero waits without a known end. From 0 to 1. |
| `ariaLabel` | — | `string` | `"Loading"` | — |  |
| `className` | — | `string` | `""` | — |  |
| `key` | — | `Key` | — | — |  |
| `ref` | — | `RefObject<HTMLSpanElement \| null> \| ((instanc...` | — | — | Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or call the ref with `null` if you passed a callback ref). |
| `status` | — | `"loading" \| "done"` | `"loading"` | — |  |
| `style` | — | `CSSProperties` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
