# Unraveling Stripes Countdown

A countdown timer for React where each minute is a stripe that unravels into an aurora strand, and a press knits minutes back.

[Live demo](https://maito.dev/components/unraveling-stripes-countdown) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/unraveling-stripes-countdown.json
```

By hand: copy this folder to `components/maito/unraveling-stripes-countdown/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { UnravelingStripesCountdown } from "@/components/maito/unraveling-stripes-countdown/UnravelingStripesCountdown";

<UnravelingStripesCountdown />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `variant` | Layout | `UnravelingStripesCountdownVariant` | `"block"` | "block", "inline" | Stacked stripes above the number, or a compact row. One of: block, inline. |
| `minutes` | Minutes | `number` | `6` | 0–10 | Minutes left at the start. One stripe is one minute. From 0 to 10. |
| `running` | Running | `boolean` | `true` | true / false | Count down on its own. True or false. |
| `interval` | Speed | `number` | `2400` | 600–6000 | Milliseconds per stripe while running. From 600 to 6000. |
| `extend` | Extend | `number` | `3` | 1–5 | Minutes knitted back by a press. From 1 to 5. |
| `className` | — | `string` | — | — |  |
| `onChange` | — | `(minutes: number) => void` | — | — | Called with the minutes left after every change. |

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
