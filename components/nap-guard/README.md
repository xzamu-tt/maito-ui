# Nap Guard

A session timeout pill for React: digits roll down as idle time runs out, any activity refills the clock, and it locks to Signed out at zero.

[Live demo](https://maito.dev/components/nap-guard) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/nap-guard.json
```

By hand: copy this folder to `components/maito/nap-guard/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { NapGuard } from "@/components/maito/nap-guard/NapGuard";

<NapGuard />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `timeout` | Timeout | `number` | `30` | 10–120 | Seconds of inactivity before the session closes. From 10 to 120. |
| `size` | Size | `"corner" \| "kiosk"` | `"corner"` | "corner", "kiosk" | Small corner pill or a large kiosk pill. One of: corner, kiosk. |
| `restart` | Restart | `number` | `0` | counter, +1 per press | Restart the countdown, or sign back in. A counter. Each increase runs the action once. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
