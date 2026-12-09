# Tide Inbox

An unread counter button for React that wears one ring per unread item and folds a ring in each time you read one.

[Live demo](https://maito.dev/components/tide-inbox) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/tide-inbox.json
```

By hand: copy this folder to `components/maito/tide-inbox/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { TideInbox } from "@/components/maito/tide-inbox/TideInbox";

<TideInbox />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `arrive` | New | `number` | `0` | counter, +1 per press | Add one unread item and its ring. A counter. Each increase runs the action once. |
| `read` | Read one | `number` | `0` | counter, +1 per press | Read one item and fold the outer ring in. A counter. Each increase runs the action once. |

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
