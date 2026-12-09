# Condensation Countdown

A countdown tile for React where a violet drop swells as time runs out, then falls onto the rolling digits and turns them to Live.

[Live demo](https://maito.dev/components/condensation-countdown) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/condensation-countdown.json
```

By hand: copy this folder to `components/maito/condensation-countdown/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { CondensationCountdown } from "@/components/maito/condensation-countdown/CondensationCountdown";

<CondensationCountdown />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `minutes` | Time left | `number` | `45` | 0–120 | Minutes until zero. 0 drops at once. From 0 to 120. |
| `label` | Label | `string` | `"Drop 08"` | up to 12 characters | Name of what is counted down to. Up to 12 characters. |
| `replay` | Restart | `number` | `0` | counter, +1 per press | Start the countdown again. A counter. Each increase runs the action once. |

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
