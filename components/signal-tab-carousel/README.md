# Signal Tab Carousel

A card carousel for React whose badges never get lost: when a card scrolls away, its tab flies into a segment bar that maps where the tagged cards are.

[Live demo](https://maito.dev/components/signal-tab-carousel) · Slide interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/signal-tab-carousel.json
```

By hand: copy this folder to `components/maito/signal-tab-carousel/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { SignalTabCarousel } from "@/components/maito/signal-tab-carousel/SignalTabCarousel";

<SignalTabCarousel />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `label` | Label | `string` | `"Rooms"` | up to 24 characters | Name of the carousel for screen readers. Up to 24 characters. |
| `index` | Card | `number` | `0` | 0–11 | Card the carousel scrolls to. From 0 to 11. |
| `className` | — | `string` | — | — |  |
| `items` | — | `SignalTabItem[]` | — | — |  |
| `onIndexChange` | — | `(index: number) => void` | — | — |  |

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
