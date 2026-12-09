# Warm-up Frame

An image frame for React whose four border sides fill with the download, then the photo develops out of an aurora flash.

[Live demo](https://maito.dev/components/warm-up-frame) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/warm-up-frame.json
```

By hand: copy this folder to `components/maito/warm-up-frame/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { WarmUpFrame } from "@/components/maito/warm-up-frame/WarmUpFrame";

<WarmUpFrame />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `ratio` | Ratio | `WarmUpRatio` | `"4-3"` | "16-9", "4-3", "1-1", "3-4" | Shape of the photo frame. One of: 16-9, 4-3, 1-1, 3-4. |
| `progress` | Progress | `number` | `64` | 0–100 | Download progress; the photo is revealed at 100. From 0 to 100. |
| `alt` | — | `string` | `"Photo"` | — |  |
| `className` | — | `string` | `""` | — |  |
| `onRetry` | — | `() => void` | — | — | Called when the retry button is pressed after an error. |
| `src` | — | `string` | — | — | Image to reveal. |
| `style` | — | `CSSProperties` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
