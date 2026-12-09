# Wingspan Comparator

A two-option comparison for React: each criterion is a pair of bars around a label, and the whole set tilts toward the option that wins more rows.

[Live demo](https://maito.dev/components/wingspan-comparator) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/wingspan-comparator.json
```

By hand: copy this folder to `components/maito/wingspan-comparator/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { WingspanComparator } from "@/components/maito/wingspan-comparator/WingspanComparator";

<WingspanComparator />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `dataset` | Data | `WingDataset` | `"plans"` | "plans", "phones", "teams" | Which two options are compared. One of: plans, phones, teams. |
| `criteria` | Criteria | `number` | `6` | 3–8 | Bars per wing. From 3 to 8. |
| `period` | Period | `WingPeriod` | `"month"` | "month", "year" | Monthly or yearly values. One of: month, year. |
| `tilt` | Tilt | `number` | `6` | 0–12 | Largest lean, in degrees. From 0 to 12. |
| `ariaLabel` | — | `string` | `"Two option comparison"` | — |  |
| `className` | — | `string` | — | — |  |
| `data` | — | `WingData` | — | — | Your own two options and rows. |
| `onFold` | — | `(folded: string[]) => void` | — | — | Called with the labels of the folded rows. |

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
