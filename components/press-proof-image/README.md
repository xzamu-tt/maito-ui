# Press Proof Image

An image loader for React that prints the picture as halftone dot passes, then presses the full photo into place, instead of a gray skeleton.

[Live demo](https://maito.dev/components/press-proof-image) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/press-proof-image.json
```

By hand: copy this folder to `components/maito/press-proof-image/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { PressProofImage } from "@/components/maito/press-proof-image/PressProofImage";

<PressProofImage />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `"card" \| "cover" \| "thumb"` | `"card"` | "thumb", "card", "cover" | Thumb, card or full-width cover. One of: thumb, card, cover. |
| `inks` | Inks | `number` | `3` | 2–4 | Color passes before the photo. From 2 to 4. |
| `alt` | — | `string` | `"Violet spheres on white"` | — |  |
| `className` | — | `string` | — | — |  |
| `onError` | — | `() => void` | — | — |  |
| `onLoad` | — | `() => void` | — | — |  |
| `preview` | — | `string` | — | — | Tiny preview (about 24px wide) used for the dot passes. Falls back to `src`. |
| `ratio` | — | `string` | `"4 / 5"` | — | CSS aspect ratio of the plate. |
| `src` | — | `string` | — | — | Full image. While it is empty or still loading, the proof waits on its last pass. |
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
