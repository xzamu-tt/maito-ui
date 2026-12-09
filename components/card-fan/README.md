# Card Fan

A plan picker for React that fans out pricing cards; the chosen card lifts, straightens and gets an aurora ring.

[Live demo](https://maito.dev/components/card-fan) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/card-fan.json
```

By hand: copy this folder to `components/maito/card-fan/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { CardFan } from "@/components/maito/card-fan/CardFan";

<CardFan />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `selected` | Selected | `number` | `1` | 0–3 | Index of the chosen card, starting at 0. From 0 to 3. |
| `period` | Period | `string` | `"/mo"` | up to 8 characters | Small text after each price. Up to 8 characters. |
| `currency` | Currency | `string` | `"$"` | up to 3 characters | Symbol before each price. Up to 3 characters. |
| `ariaLabel` | — | `string` | `"Plan"` | — |  |
| `cards` | — | `PlanCard[]` | — | — |  |
| `className` | — | `string` | `""` | — |  |
| `onSelect` | — | `(index: number) => void` | — | — | Called with the new index when the selection changes. |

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
