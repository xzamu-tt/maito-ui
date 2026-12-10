# Thread Connect

A grid of round toggle buttons for React where one accent thread grows through every tool you connect.

[Live demo](https://maito.dev/components/thread-connect) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/thread-connect.json
```

By hand: copy this folder to `components/maito/thread-connect/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ThreadConnect } from "@/components/maito/thread-connect/ThreadConnect";

<ThreadConnect />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `connected` | Connected | `number` | `3` | 0–6 | How many tools are connected. The thread grows or pulls back to match. From 0 to 6. |
| `ariaLabel` | — | `string` | `"Integrations"` | — |  |
| `className` | — | `string` | — | — |  |
| `defaultConnected` | — | `string[]` | — | — | Ids connected on mount, in the order the thread passes them. |
| `onConnect` | — | `(id: string) => void` | — | — |  |
| `onDisconnect` | — | `(id: string) => void` | — | — |  |
| `style` | — | `CSSProperties` | — | — |  |
| `tools` | — | `ThreadTool[]` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
