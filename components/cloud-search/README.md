# Cloud Search

A search field for React shaped like a cloud that grows one puff per letter and completes the place you started typing.

[Live demo](https://maito.dev/components/cloud-search) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/cloud-search.json
```

By hand: copy this folder to `components/maito/cloud-search/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { CloudSearch } from "@/components/maito/cloud-search/CloudSearch";

<CloudSearch />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `query` | Query | `string` | `"Li"` | up to 16 characters | Text typed into the cloud. Up to 16 characters. |
| `placeholder` | Placeholder | `string` | `"Search"` | up to 12 characters | Faded word in the empty cloud. Up to 12 characters. |
| `className` | — | `string` | `""` | — |  |
| `onSelect` | — | `(place: string) => void` | — | — | Called with the place that was completed. |
| `places` | — | `string[]` | — | — | Places the field completes. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
