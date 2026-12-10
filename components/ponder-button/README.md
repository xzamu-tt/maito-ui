# Ponder Button

A hold-to-confirm button for React that fills while you press and springs to a check when the hold completes.

[Live demo](https://maito.dev/components/ponder-button) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/ponder-button.json
```

By hand: copy this folder to `components/maito/ponder-button/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { PonderButton } from "@/components/maito/ponder-button/PonderButton";

<PonderButton />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `mode` | Action | `PonderMode` | `"publish"` | "publish", "delete" | Publish with a short hold, or delete with a longer one. One of: publish, delete. |
| `className` | — | `string` | — | — |  |
| `labels` | — | `PonderLabels` | — | — | Text at rest and once done; each part falls back to the mode's own words. |
| `style` | — | `CSSProperties` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
