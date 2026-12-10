# Ghost Toasts

A toast stack for React: cards that spring in on top, fan open on hover and swipe away.

[Live demo](https://maito.dev/components/ghost-toasts) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/ghost-toasts.json
```

By hand: copy this folder to `components/maito/ghost-toasts/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { GhostToasts } from "@/components/maito/ghost-toasts/GhostToasts";

<GhostToasts />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `push` | Push | `number` | `0` | counter, +1 per press | Plays the next simulated toast. A counter. Each increase runs the action once. |
| `seconds` | Duration | `number` | `5` | 2–10 | Seconds before a new toast closes itself. From 2 to 10. |
| `max` | Max | `number` | `4` | 1–6 | Toasts kept at once. From 1 to 6. |
| `label` | — | `string` | `"Notifications"` | — |  |
| `queue` | — | `GhostToastItem[]` | — | — | Toasts played in turn on each push. |
| `toasts` | — | `GhostToastItem[]` | — | — | Toasts already on the stack at start. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
