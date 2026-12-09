# Ghost Frame Loader

A progress frame for React: a purple ribbon springs clockwise around an empty frame, the percent rolls with it, and at 100 the frame closes in aurora.

[Live demo](https://maito.dev/components/ghost-frame-loader) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/ghost-frame-loader.json
```

By hand: copy this folder to `components/maito/ghost-frame-loader/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { GhostFrameLoader } from "@/components/maito/ghost-frame-loader/GhostFrameLoader";

<GhostFrameLoader />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `progress` | Progress | `number` | `60` | 0–100 % | Progress from 0 to 100; 100 confirms in aurora. From 0% to 100%. |
| `shape` | Shape | `GhostFrameLoaderShape` | `"square"` | "square", "circle" | Square frame, or a circle for avatars and round buttons. One of: square, circle. |
| `size` | Size | `GhostFrameLoaderSize` | `"card"` | "inline", "button", "card", "page" | 16px inline, 20px button, 36px card or 64px page. One of: inline, button, card, page. |
| `className` | — | `string` | — | — |  |
| `label` | — | `string` | `"Loading"` | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
