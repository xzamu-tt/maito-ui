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
| `altValue` | — | `string` | — | — | What the lens reveals over the amount. |
| `className` | — | `string` | — | — |  |
| `value` | — | `string` | — | — | The amount under the lens. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
