# Gel Window Lens

A draggable filter lens for React: slide a glass window over a list and the rows that match light up inside it, with a rolling count.

[Live demo](https://maito.dev/components/gel-window-lens) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/gel-window-lens.json
```

By hand: copy this folder to `components/maito/gel-window-lens/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { GelWindowLens } from "@/components/maito/gel-window-lens/GelWindowLens";

<GelWindowLens />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Lens size | `GelWindowLensSize` | `"l"` | "s", "l" | Small or large lens. One of: s, l. |
| `className` | — | `string` | — | — |  |
| `rows` | — | `GelRow[]` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
