# Margin Proof

A margin number for React that proves itself: press it and the formula behind it arrives term by term under an aurora rule.

[Live demo](https://maito.dev/components/margin-proof) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/margin-proof.json
```

By hand: copy this folder to `components/maito/margin-proof/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { MarginProof } from "@/components/maito/margin-proof/MarginProof";

<MarginProof />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `revenue` | Revenue | `number` | `48` | 10–90 | Revenue in thousands; the margin and the formula follow it. From 10 to 90. |
| `goods` | Goods | `number` | `25` | 0–60 | Cost of goods in thousands. From 0 to 60. |
| `shipping` | Shipping | `number` | `6` | 0–20 | Shipping cost in thousands. From 0 to 20. |
| `open` | Proof | `boolean` | `false` | true / false | Show the formula under the number. True or false. |
| `label` | Label | `string` | `"Margin"` | up to 18 characters | Label above the number. Up to 18 characters. |
| `className` | — | `string` | — | — |  |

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
