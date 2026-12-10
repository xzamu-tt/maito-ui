# Mural Brush

A React image hover effect: the pointer leaves a wave trail that repaints the photo in flat accent inks, then dries away.

[Live demo](https://maito.dev/components/mural-brush) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/mural-brush.json
```

By hand: copy this folder to `components/maito/mural-brush/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { MuralBrush } from "@/components/maito/mural-brush/MuralBrush";

<MuralBrush />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `alt` | — | `string` | `"A painted landscape"` | — |  |
| `className` | — | `string` | — | — |  |
| `key` | — | `Key` | — | — |  |
| `ratio` | — | `string` | `"4 / 3"` | — | CSS aspect-ratio of the frame. |
| `ref` | — | `RefObject<MuralBrushHandle \| null> \| ((instan...` | — | — | Allows getting a ref to the component instance. Once the component unmounts, React will set `ref.current` to `null` (or call the ref with `null` if you passed a callback ref). |
| `src` | — | `string` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
