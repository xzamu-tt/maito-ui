# Catalog Slip Pile

A pile of tag pills for React that drops in, can be shoved with the pointer, then springs into tidy columns with the featured tag tilted.

[Live demo](https://maito.dev/components/catalog-slip-pile) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/catalog-slip-pile.json
```

By hand: copy this folder to `components/maito/catalog-slip-pile/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { CatalogSlipPile } from "@/components/maito/catalog-slip-pile/CatalogSlipPile";

<CatalogSlipPile />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `featured` | Featured | `string` | `"Typography"` | "Design", "Typography", "Paper", "2026", "Print", "Grid", "Archive", "Editorial", "Books", "Identity" | The tag that stays tilted. One of: Design, Typography, Paper, 2026, Print, Grid, Archive, Editorial, Books, Identity. |
| `className` | — | `string` | `""` | — |  |
| `onFeaturedChange` | — | `(tag: string) => void` | — | — |  |
| `tags` | — | `string[]` | — | — |  |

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
