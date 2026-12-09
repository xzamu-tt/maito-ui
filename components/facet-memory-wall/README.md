# Facet Memory Wall

A wall of square cells, each split into four triangular facets: press a cell to light one more facet.

[Live demo](https://maito.dev/components/facet-memory-wall) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/facet-memory-wall.json
```

By hand: copy this folder to `components/maito/facet-memory-wall/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { FacetMemoryWall } from "@/components/maito/facet-memory-wall/FacetMemoryWall";

<FacetMemoryWall />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `"hero" \| "panel" \| "mini"` | `"hero"` | "hero", "panel", "mini" | Cell size: 56px hero, 40px panel, 24px mini. One of: hero, panel, mini. |
| `memories` | — | `Memory[]` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
