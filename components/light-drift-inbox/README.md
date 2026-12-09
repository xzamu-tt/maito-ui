# Light Drift Inbox

A notification stack for React: new cards land on top with a spring and you throw the top card off to clear it.

[Live demo](https://maito.dev/components/light-drift-inbox) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/light-drift-inbox.json
```

By hand: copy this folder to `components/maito/light-drift-inbox/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { LightDriftInbox } from "@/components/maito/light-drift-inbox/LightDriftInbox";

<LightDriftInbox />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `count` | Items | `number` | `5` | 2–6 | How many items the stack starts with. From 2 to 6. |
| `arrive` | Arrive | `number` | `0` | counter, +1 per press | A new item lands on top of the stack. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |
| `items` | — | `InboxItem[]` | — | — | Items in arrival order; new arrivals cycle through them. |
| `onRest` | — | `(title: string) => void` | — | — | Called with the title of a card thrown off the stack. |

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
