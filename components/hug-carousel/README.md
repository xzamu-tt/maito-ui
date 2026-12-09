# Hug Carousel

A carousel for React where the cards on each side lean in behind the active one, and you drag, flick, press a card or use the arrow keys to move.

[Live demo](https://maito.dev/components/hug-carousel) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/hug-carousel.json
```

By hand: copy this folder to `components/maito/hug-carousel/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { HugCarousel } from "@/components/maito/hug-carousel/HugCarousel";

<HugCarousel />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `"hero" \| "regular"` | `"regular"` | "regular", "hero" | Regular cards or larger hero cards. One of: regular, hero. |
| `count` | Cards | `number` | `6` | 2–8 | How many cards the carousel holds. From 2 to 8. |
| `ariaLabel` | — | `string` | `"Plans"` | — |  |
| `className` | — | `string` | — | — |  |
| `defaultIndex` | — | `number` | `0` | — |  |
| `index` | — | `number` | — | — | Controlled active card. |
| `items` | — | `HugItem[]` | — | — | Cards to show. Defaults to eight sample plans. |
| `onChange` | — | `(index: number) => void` | — | — |  |
| `style` | — | `CSSProperties` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
