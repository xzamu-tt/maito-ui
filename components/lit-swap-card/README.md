# Lit Swap Card

A currency exchange card for React: press the round button and the two currencies trade places on a spring while the amounts roll.

[Live demo](https://maito.dev/components/lit-swap-card) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/lit-swap-card.json
```

By hand: copy this folder to `components/maito/lit-swap-card/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { LitSwapCard } from "@/components/maito/lit-swap-card/LitSwapCard";

<LitSwapCard />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `amount` | Amount | `number` | `1250` | 0–10000 | Amount you pay. From 0 to 10000. |
| `from` | Pay with | `string` | `"USD"` | "USD", "EUR", "GBP", "JPY", "MXN", "CAD", "CHF", "BTC" | Currency you pay with. One of: USD, EUR, GBP, JPY, MXN, CAD, CHF, BTC. |
| `to` | Get | `string` | `"EUR"` | "USD", "EUR", "GBP", "JPY", "MXN", "CAD", "CHF", "BTC" | Currency you get. One of: USD, EUR, GBP, JPY, MXN, CAD, CHF, BTC. |
| `currencies` | — | `Currency[]` | — | — |  |
| `onChange` | — | `(v: { pay: number; payCurrency: string; get:...` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
