# Ink Promise Empty State

An empty-state slot for React: a tilted dashed outline that closes into a solid, straight row holding the first item when pressed.

[Live demo](https://maito.dev/components/ink-promise-empty-state) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/ink-promise-empty-state.json
```

By hand: copy this folder to `components/maito/ink-promise-empty-state/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { InkPromiseEmptyState } from "@/components/maito/ink-promise-empty-state/InkPromiseEmptyState";

<InkPromiseEmptyState />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `title` | Title | `string` | `"Your first note goes here"` | up to 32 characters | What the empty slot promises. Up to 32 characters. |
| `item` | Item | `string` | `"Call the plumber at nine"` | up to 32 characters | The first item that fills the slot. Up to 32 characters. |
| `className` | — | `string` | — | — |  |
| `onCreate` | — | `() => void` | — | — |  |
| `style` | — | `CSSProperties` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
