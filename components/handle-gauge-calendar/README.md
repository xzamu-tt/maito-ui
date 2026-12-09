# Handle Gauge Calendar

A 20-week activity calendar for React where each day is a small drawer pulled open as far as that day was busy.

[Live demo](https://maito.dev/components/handle-gauge-calendar) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/handle-gauge-calendar.json
```

By hand: copy this folder to `components/maito/handle-gauge-calendar/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { HandleGaugeCalendar } from "@/components/maito/handle-gauge-calendar/HandleGaugeCalendar";

<HandleGaugeCalendar />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `"compact" \| "large"` | `"compact"` | "compact", "large" | Small drawers, or large ones. One of: compact, large. |
| `today` | Today | `number` | `4` | 0–20 | How many things shipped today. From 0 to 20. |
| `label` | Label | `string` | `"Shipped"` | up to 14 characters | Word after the day count. Up to 14 characters. |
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
