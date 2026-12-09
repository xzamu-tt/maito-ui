# Evaporating Trial

A trial countdown word for React that evaporates as days pass: its letters drift apart, rise and blur, and holding it springs them back solid.

[Live demo](https://maito.dev/components/evaporating-trial) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/evaporating-trial.json
```

By hand: copy this folder to `components/maito/evaporating-trial/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { EvaporatingTrial } from "@/components/maito/evaporating-trial/EvaporatingTrial";

<EvaporatingTrial />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `daysLeft` | Days left | `number` | `4` | 0–30 | How much of the trial remains. From 0 to 30. |
| `days` | Length | `number` | `7` | 3–30 | Length of the trial in days. From 3 to 30. |
| `name` | Name | `string` | `"Pro"` | up to 12 characters | The word that evaporates. Up to 12 characters. |
| `replay` | Replay | `number` | `0` | counter, +1 per press | Evaporate again from yesterday. A counter. Each increase runs the action once. |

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
