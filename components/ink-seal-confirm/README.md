# Ink Seal Confirm

A round hold-to-confirm button for React: ink wells up from its center while you hold, and when it is full the seal lifts, stamps and stays confirmed.

[Live demo](https://maito.dev/components/ink-seal-confirm) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/ink-seal-confirm.json
```

By hand: copy this folder to `components/maito/ink-seal-confirm/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { InkSealConfirm } from "@/components/maito/ink-seal-confirm/InkSealConfirm";

<InkSealConfirm />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `mode` | Action | `InkSealMode` | `"approve"` | "approve", "paid", "receive" | What the seal confirms. One of: approve, paid, receive. |
| `holdMs` | Hold time | `number` | `900` | 400–2000 | How long to hold before it stamps, in ms. From 400 to 2000. |
| `clear` | Reset | `number` | `0` | counter, +1 per press | Put the seal back to unconfirmed. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |
| `onStamp` | — | `(mode: InkSealMode) => void` | — | — | Called with the mode when the seal stamps. |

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
