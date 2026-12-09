# Jelly Lens

A jelly lens for React that you drag over a price to read it in another currency.

[Live demo](https://maito.dev/components/jelly-lens) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/jelly-lens.json
```

By hand: copy this folder to `components/maito/jelly-lens/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { JellyLens } from "@/components/maito/jelly-lens/JellyLens";

<JellyLens />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `zoom` | Zoom | `number` | `1.15` | 1–1.6 | Magnification inside the lens. From 1 to 1.6. |
| `className` | — | `string` | — | — |  |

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
