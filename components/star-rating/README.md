# Star Rating

A five-star rating input for React whose stars fill in sequence with a purple gradient and the last one hops into place.

[Live demo](https://maito.dev/components/star-rating) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/star-rating.json
```

By hand: copy this folder to `components/maito/star-rating/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { StarRating } from "@/components/maito/star-rating/StarRating";

<StarRating />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `value` | Rating | `number` | `4` | 0–5 | Number of filled stars. From 0 to 5. |
| `size` | Size | `"large" \| "small"` | `"large"` | "large", "small" | Large stars or a small row. One of: large, small. |
| `className` | — | `string` | — | — |  |
| `onChange` | — | `(value: number) => void` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
