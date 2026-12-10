# Pixel Tide Caption

A photo caption for React that rises on a tide of pixels instead of a blur or a gradient.

[Live demo](https://maito.dev/components/pixel-tide-caption) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/pixel-tide-caption.json
```

By hand: copy this folder to `components/maito/pixel-tide-caption/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { PixelTideCaption } from "@/components/maito/pixel-tide-caption/PixelTideCaption";

<PixelTideCaption />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `title` | Title | `string` | `"Granite valley, 6:40 a.m."` | up to 48 characters | Caption title. Up to 48 characters. |
| `alt` | — | `string` | `"Granite cliffs above a still river"` | — |  |
| `src` | — | `string` | `"https://picsum.photos/id/1043/960/720"` | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
