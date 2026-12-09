# Staged Price

A price pill for React where only the changed digits roll to their new value, left to right, over a brief aurora flash.

[Live demo](https://maito.dev/components/staged-price) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/staged-price.json
```

By hand: copy this folder to `components/maito/staged-price/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { StagedPrice } from "@/components/maito/staged-price/StagedPrice";

<StagedPrice />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `decimals` | Decimals | `number` | `2` | 0–4 | Digits after the decimal point. From 0 to 4. |
| `label` | Label | `string` | `"ETH / USD"` | up to 24 characters | Name of what is priced. Up to 24 characters. |
| `rise` | Price up | `number` | `0` | counter, +1 per press | Raise the price by a random small amount. A counter. Each increase runs the action once. |
| `drop` | Price down | `number` | `0` | counter, +1 per press | Lower the price by a random small amount. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |
| `currency` | — | `string` | `"$"` | — |  |
| `locale` | — | `string` | `"en-US"` | — |  |
| `value` | — | `number` | `3412.8` | — |  |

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
