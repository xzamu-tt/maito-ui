# Wake Track

A 24-hour strip for React where you drag to paint the times a job runs, in 15-minute steps.

[Live demo](https://maito.dev/components/wake-track) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/wake-track.json
```

By hand: copy this folder to `components/maito/wake-track/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { WakeTrack } from "@/components/maito/wake-track/WakeTrack";

<WakeTrack />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `className` | — | `string` | — | — |  |
| `defaultSlots` | — | `WakeSlot[]` | — | — | 96 slots, one every 15 minutes from 00:00. |
| `onSlotsChange` | — | `(slots: WakeSlot[]) => void` | — | — | Called after a paint stroke or a key press. |
| `style` | — | `CSSProperties` | — | — |  |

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
