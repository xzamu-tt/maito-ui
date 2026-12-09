# Drift Countdown

A countdown number for React: drag it or use the arrow keys and the digits roll to the new value.

[Live demo](https://maito.dev/components/drift-countdown) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/drift-countdown.json
```

By hand: copy this folder to `components/maito/drift-countdown/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { DriftCountdown } from "@/components/maito/drift-countdown/DriftCountdown";

<DriftCountdown />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `days` | Days left | `number` | `12` | 1–99 | Time left, in days. From 1 to 99. |
| `unit` | Unit | `DriftUnit` | `"days"` | "days", "hours" | Count in days or in hours. One of: days, hours. |
| `onChange` | — | `(hoursLeft: number) => void` | — | — |  |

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
