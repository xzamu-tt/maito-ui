# Sustained Note

A hold-to-confirm button for React: an accent fill sweeps across the pill while held and springs back if you let go early.

[Live demo](https://maito.dev/components/sustained-note) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/sustained-note.json
```

By hand: copy this folder to `components/maito/sustained-note/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { SustainedNote } from "@/components/maito/sustained-note/SustainedNote";

<SustainedNote />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `action` | Action | `SustainedNoteAction` | `"delete"` | "delete", "publish" | What the hold confirms. One of: delete, publish. |
| `duration` | Hold | `number` | `1.2` | 0.8–3 | Seconds to hold. From 0.8 to 3. |
| `className` | — | `string` | — | — |  |
| `doneLabel` | — | `string` | — | — | Pill text once confirmed; defaults to the action's own words. |
| `holdLabel` | — | `string` | — | — | Pill text while waiting; defaults to the action's own words. |
| `onConfirm` | — | `() => void` | — | — | Called when the hold completes. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
