# Billow Headline

A hero headline for React where a short word is cut out of a near-black wedge; a click swaps in the next word on a spring with an aurora flash.

[Live demo](https://maito.dev/components/billow-headline) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/billow-headline.json
```

By hand: copy this folder to `components/maito/billow-headline/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { BillowHeadline } from "@/components/maito/billow-headline/BillowHeadline";

<BillowHeadline />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `as` | — | `"h1" \| "h2"` | `"h2"` | — |  |
| `className` | — | `string` | — | — |  |
| `index` | — | `number` | `0` | — |  |
| `onIndexChange` | — | `(index: number) => void` | — | — |  |
| `words` | — | `string[]` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
