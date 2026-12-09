# Lasso Select

A multi-select tile grid for React where you draw a freehand lasso around tiles and the stroke springs into a neat loop.

[Live demo](https://maito.dev/components/chalk-lasso) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/chalk-lasso.json
```

By hand: copy this folder to `components/maito/chalk-lasso/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ChalkLasso } from "@/components/maito/chalk-lasso/ChalkLasso";

<ChalkLasso />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `photos` | Tiles | `number` | `6` | 3–9 | How many tiles are in the grid. From 3 to 9. |
| `columns` | Columns | `number` | `3` | 2–4 | Tiles per row. From 2 to 4. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
