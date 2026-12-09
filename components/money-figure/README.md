# Money Figure

A pressable balance for React whose digits roll like an odometer, dip back before they move and glow purple while the value changes.

[Live demo](https://maito.dev/components/money-figure) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/money-figure.json
```

By hand: copy this folder to `components/maito/money-figure/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { MoneyFigure } from "@/components/maito/money-figure/MoneyFigure";

<MoneyFigure />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `currency` | Currency | `MoneyFigureCurrency` | `"EUR"` | "EUR", "MXN", "JPY" | Euro with the symbol after the number, Mexican peso or Japanese yen with none. One of: EUR, MXN, JPY. |
| `deposit` | Add funds | `number` | `0` | counter, +1 per press | Raises the balance by the next sample amount and rolls the digits up. A counter. Each increase runs the action once. |
| `withdraw` | Spend | `number` | `0` | counter, +1 per press | Lowers the balance by the next sample amount and rolls the digits down. A counter. Each increase runs the action once. |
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
