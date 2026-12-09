# Clearing Search

A search field for React whose matching options spring into a ring around it while the rest fade off.

[Live demo](https://maito.dev/components/clearing-search) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/clearing-search.json
```

By hand: copy this folder to `components/maito/clearing-search/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ClearingSearch } from "@/components/maito/clearing-search/ClearingSearch";

<ClearingSearch />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `query` | Query | `string` | `""` | up to 20 characters | Text typed into the field. Up to 20 characters. |
| `placeholder` | Placeholder | `string` | `"Find a recipe"` | up to 20 characters | Faded hint in the empty field. Up to 20 characters. |
| `className` | — | `string` | `""` | — |  |
| `onSelect` | — | `(label: string) => void` | — | — | Called with the option that was chosen. |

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
