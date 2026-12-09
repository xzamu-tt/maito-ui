# Rewind Roll Toast

An undo toast for React with a thin line for the time left; pressing Undo rewinds the line to full and rolls the message to Restored.

[Live demo](https://maito.dev/components/rewind-roll-toast) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/rewind-roll-toast.json
```

By hand: copy this folder to `components/maito/rewind-roll-toast/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { RewindRollToast } from "@/components/maito/rewind-roll-toast/RewindRollToast";

<RewindRollToast />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `message` | Message | `string` | `"Moved to trash · 3 files"` | up to 32 characters | Text of the toast. Up to 32 characters. |
| `actionLabel` | Action | `string` | `"Undo"` | up to 10 characters | Label of the undo button. Up to 10 characters. |
| `doneLabel` | Confirmation | `string` | `"Restored"` | up to 16 characters | Text shown after the undo. Up to 16 characters. |
| `duration` | — | `number` | `6000` | — |  |
| `onClose` | — | `() => void` | — | — |  |
| `onExpire` | — | `() => void` | — | — |  |
| `onUndo` | — | `() => void` | — | — |  |
| `open` | — | `boolean` | — | — |  |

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
