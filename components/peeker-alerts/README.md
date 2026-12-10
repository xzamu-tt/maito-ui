# Peeker Alerts

A row of unread alerts for React that peek over a ledge, taller when urgent, and rise into a small card on hover or focus.

[Live demo](https://maito.dev/components/peeker-alerts) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/peeker-alerts.json
```

By hand: copy this folder to `components/maito/peeker-alerts/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { PeekerAlerts } from "@/components/maito/peeker-alerts/PeekerAlerts";

<PeekerAlerts />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `"compact" \| "full"` | `"full"` | "full", "compact" | Full or compact tabs. One of: full, compact. |
| `count` | Alerts | `number` | `5` | 0–7 | Unread alerts when it starts. From 0 to 7. |
| `add` | New alert | `number` | `0` | counter, +1 per press | A new alert springs up over the ledge. A counter. Each increase runs the action once. |
| `alerts` | — | `PeekerAlert[]` | — | — | Alerts to show; they repeat in order when count or add asks for more. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
