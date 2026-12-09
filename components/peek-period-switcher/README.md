# Peek Period Switcher

A period switcher for React where each option carries a tiny trend line and a spring thumb slides to the selected one.

[Live demo](https://maito.dev/components/peek-period-switcher) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/peek-period-switcher.json
```

By hand: copy this folder to `components/maito/peek-period-switcher/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { PeekPeriodSwitcher } from "@/components/maito/peek-period-switcher/PeekPeriodSwitcher";

<PeekPeriodSwitcher />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `period` | Period | `PeekPeriod` | `"1M"` | "1D", "1W", "1M", "3M", "1Y" | Selected period. One of: 1D, 1W, 1M, 3M, 1Y. |
| `className` | — | `string` | — | — |  |
| `onPeriodChange` | — | `(period: PeekPeriod) => void` | — | — | Called when a period is picked. |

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
