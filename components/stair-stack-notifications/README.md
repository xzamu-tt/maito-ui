# Stair Stack Notifications

A notification stack for React where waiting notices step back 8px up and right, and the front card is thrown away with a swipe.

[Live demo](https://maito.dev/components/stair-stack-notifications) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/stair-stack-notifications.json
```

By hand: copy this folder to `components/maito/stair-stack-notifications/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { StairStack } from "@/components/maito/stair-stack-notifications/StairStack";

<StairStack />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `loop` | Loop | `boolean` | `true` | true / false | Dismissed notices go back to the end of the stack. True or false. |
| `className` | — | `string` | `""` | — |  |
| `defaultItems` | — | `StairNotice[]` | — | — |  |
| `items` | — | `StairNotice[]` | — | — |  |
| `label` | — | `string` | `"Notifications"` | — |  |
| `onItemsChange` | — | `(items: StairNotice[]) => void` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
