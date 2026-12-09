# Viewfinder Select

A multi-select grid for React where you drag a viewfinder over tiles and release to select everything inside the frame.

[Live demo](https://maito.dev/components/viewfinder-select) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/viewfinder-select.json
```

By hand: copy this folder to `components/maito/viewfinder-select/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ViewfinderSelect } from "@/components/maito/viewfinder-select/ViewfinderSelect";

<ViewfinderSelect />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `count` | Tiles | `number` | `8` | 4–12 | How many tiles the grid shows. From 4 to 12. |
| `columns` | Columns | `number` | `4` | 2–4 | Columns of the grid. From 2 to 4. |
| `className` | — | `string` | `""` | — |  |
| `onChange` | — | `(picked: string[]) => void` | — | — | Called with the selected tile labels, in grid order. |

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
