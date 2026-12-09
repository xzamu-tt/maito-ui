# Clean Record Badge

A streak badge for React: a shield and a day count that rolls up on each clean day and back to zero on an incident.

[Live demo](https://maito.dev/components/clean-record-badge) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/clean-record-badge.json
```

By hand: copy this folder to `components/maito/clean-record-badge/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { CleanRecordBadge } from "@/components/maito/clean-record-badge/CleanRecordBadge";

<CleanRecordBadge />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `day` | Clean day | `number` | `0` | counter, +1 per press | Add one day without incidents. A counter. Each increase runs the action once. |
| `incident` | Incident | `number` | `0` | counter, +1 per press | Log an incident today: minor, then major. A counter. Each increase runs the action once. |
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
