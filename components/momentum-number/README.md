# Momentum Number

A number button for React whose digits roll to each new reading while the whole number hops up or down with a spring.

[Live demo](https://maito.dev/components/momentum-number) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/momentum-number.json
```

By hand: copy this folder to `components/maito/momentum-number/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { MomentumNumber } from "@/components/maito/momentum-number/MomentumNumber";

<MomentumNumber />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `next` | Next reading | `number` | `0` | counter, +1 per press | Simulate the next reading arriving. A counter. Each increase runs the action once. |
| `value` | Value | `number` | `12450` | 0–30000 | Set the reading shown now; each change rolls. From 0 to 30000. |
| `format` | Format | `Format` | `"count"` | "count", "money", "compact" | Plain count, money or short form. One of: count, money, compact. |
| `className` | — | `string` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
