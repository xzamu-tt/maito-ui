# Attentive Drop

A white drop for React with one ink pupil that springs toward the pointer or the focused element; press it to close its lid.

[Live demo](https://maito.dev/components/attentive-drop) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/attentive-drop.json
```

By hand: copy this folder to `components/maito/attentive-drop/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { AttentiveDrop } from "@/components/maito/attentive-drop/AttentiveDrop";

<AttentiveDrop />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `"inline" \| "card" \| "hero"` | `"hero"` | "inline", "card", "hero" | Next to a field, in a card, or as a hero. One of: inline, card, hero. |
| `state` | State | `AttentiveDropState` | `"idle"` | "idle", "private" | Watching, or paused with the lid closed. One of: idle, private. |
| `className` | — | `string` | — | — |  |
| `status` | — | `string` | `""` | — | Announced status in words; empty uses the built-in one. |
| `style` | — | `CSSProperties` | — | — |  |
| `target` | — | `HTMLElement` | — | — | Element the drop looks at instead of the pointer. |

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
