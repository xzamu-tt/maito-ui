# Brim Shade

A balance card for React whose value hides under a pill brim; tap or drag the brim up to reveal it.

[Live demo](https://maito.dev/components/brim-shade) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/brim-shade.json
```

By hand: copy this folder to `components/maito/brim-shade/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { BrimShade } from "@/components/maito/brim-shade/BrimShade";

<BrimShade />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `balance` | Balance | `number` | `12450` | 0–50000 | Amount hidden under the brim. From 0 to 50000. |
| `label` | Label | `string` | `"Balance"` | up to 20 characters | Name of the value. Up to 20 characters. |
| `className` | — | `string` | `""` | — |  |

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
