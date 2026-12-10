# Balance Carousel

A balance card for React that you swipe between accounts; the track follows the finger, springs to rest and the digits roll into place.

[Live demo](https://maito.dev/components/balance-carousel) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/balance-carousel.json
```

By hand: copy this folder to `components/maito/balance-carousel/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { BalanceCarousel } from "@/components/maito/balance-carousel/BalanceCarousel";

<BalanceCarousel />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `page` | Account | `number` | `0` | 0–3 | Index of the account shown, starting at 0. From 0 to 3. |
| `accounts` | — | `BalanceAccount[]` | — | — | Accounts to show; balances are in minor units (cents). |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
