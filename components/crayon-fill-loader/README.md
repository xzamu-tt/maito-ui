# Crayon Fill Loader

A loading placeholder for React that fills a white sheet with crayon rows as progress grows and washes into an aurora gradient at one hundred percent.

[Live demo](https://maito.dev/components/crayon-fill-loader) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/crayon-fill-loader.json
```

By hand: copy this folder to `components/maito/crayon-fill-loader/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { CrayonFillLoader } from "@/components/maito/crayon-fill-loader/CrayonFillLoader";

<CrayonFillLoader />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `progress` | Progress | `number` | `64` | 0–100 % | Loaded share; the rows fill the sheet top to bottom. From 0% to 100%. |
| `load` | Simulate load | `number` | `0` | counter, +1 per press | Start a full load on a blank sheet. A counter. Each increase runs the action once. |
| `aspect` | Shape | `CrayonFillAspect` | `"portrait"` | "portrait", "square", "banner" | Shape of the slot. One of: portrait, square, banner. |
| `alt` | Label | `string` | `"Loading image"` | up to 40 characters | Name read by screen readers. Up to 40 characters. |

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
