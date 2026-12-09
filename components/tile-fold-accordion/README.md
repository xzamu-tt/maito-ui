# Tile Fold Accordion

An accordion for React where opening a section unfolds a strip of purple tiles beside its answer, and closing folds them back up.

[Live demo](https://maito.dev/components/tile-fold-accordion) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/tile-fold-accordion.json
```

By hand: copy this folder to `components/maito/tile-fold-accordion/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { TileFoldAccordion } from "@/components/maito/tile-fold-accordion/TileFoldAccordion";

<TileFoldAccordion />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `TileFoldSize` | `"default"` | "compact", "default", "large" | Tile size: 32, 48 or 64 px. One of: compact, default, large. |
| `multiple` | Many open | `boolean` | `false` | true / false | Let several sections stay open. True or false. |
| `className` | — | `string` | — | — |  |
| `defaultOpen` | — | `string[]` | — | — |  |
| `items` | — | `TileFoldItem[]` | — | — |  |
| `onOpenChange` | — | `(open: string[]) => void` | — | — |  |
| `open` | — | `string[]` | — | — |  |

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
