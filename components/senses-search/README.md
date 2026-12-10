# Senses Search

A search field for React where the query is one big word that fills with ink as the match gets surer and takes the accent gradient when it is exact.

[Live demo](https://maito.dev/components/senses-search) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/senses-search.json
```

By hand: copy this folder to `components/maito/senses-search/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { SensesSearch } from "@/components/maito/senses-search/SensesSearch";

<SensesSearch />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `"large" \| "small"` | `"large"` | "large", "small" | Size of the inked word. One of: large, small. |
| `sample` | Sample | `number` | `0` | counter, +1 per press | Types a sample query. A counter. Each increase runs the action once. |
| `clear` | Clear | `number` | `0` | counter, +1 per press | Clears the query. A counter. Each increase runs the action once. |
| `placeholder` | Placeholder | `string` | `"search"` | up to 12 characters | Word shown faintly while the field is empty. Up to 12 characters. |
| `className` | — | `string` | — | — |  |
| `items` | — | `string[]` | — | — | The searchable entries. |
| `samples` | — | `string[]` | — | — | Queries typed in turn when `sample` is raised. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
