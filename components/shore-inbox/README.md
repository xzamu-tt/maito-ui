# Shore Inbox

A notification stack for React where each new item springs in on top and the oldest is pushed off the end.

[Live demo](https://maito.dev/components/shore-inbox) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/shore-inbox.json
```

By hand: copy this folder to `components/maito/shore-inbox/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ShoreInbox } from "@/components/maito/shore-inbox/ShoreInbox";

<ShoreInbox />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `wave` | New item | `number` | `0` | counter, +1 per press | Bring in a new notification. A counter. Each increase runs the action once. |
| `tide` | Sweep oldest | `number` | `0` | counter, +1 per press | Push the oldest notification off the end. A counter. Each increase runs the action once. |
| `max` | Stack size | `number` | `5` | 3–5 | Most notifications before the oldest is pushed out. From 3 to 5. |
| `className` | — | `string` | `""` | — |  |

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
