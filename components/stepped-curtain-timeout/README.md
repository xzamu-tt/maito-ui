# Stepped Curtain Timeout

A countdown pill for React where stepped accent bands close in from both sides each second; a press springs them back open and restarts the time.

[Live demo](https://maito.dev/components/stepped-curtain-timeout) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/stepped-curtain-timeout.json
```

By hand: copy this folder to `components/maito/stepped-curtain-timeout/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { SteppedCurtainTimeout } from "@/components/maito/stepped-curtain-timeout/SteppedCurtainTimeout";

<SteppedCurtainTimeout />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `duration` | Duration | `number` | `30` | 10–120 s | Seconds until the curtain closes. From 10 s to 120 s. |
| `restart` | Restart | `number` | `0` | counter, +1 per press | Reopen the curtain and start the time again. A counter. Each increase runs the action once. |
| `className` | — | `string` | `""` | — |  |
| `onExpire` | — | `() => void` | — | — |  |
| `onExtend` | — | `() => void` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
