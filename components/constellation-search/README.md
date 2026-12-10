# Constellation Search

A document search for React where each document is a dot and typing ignites the matching dots and draws the lines between them.

[Live demo](https://maito.dev/components/constellation-search) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/constellation-search.json
```

By hand: copy this folder to `components/maito/constellation-search/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ConstellationSearch } from "@/components/maito/constellation-search/ConstellationSearch";

<ConstellationSearch />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `query` | Query | `string` | `""` | up to 24 characters | Starting search text. Up to 24 characters. |
| `placeholder` | Placeholder | `string` | `"Search an idea…"` | up to 32 characters | Text in the empty field. Up to 32 characters. |
| `groups` | — | `ConstellationGroup[]` | — | — | Groups of documents: name, center in the field (0 to 1) and titles. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
