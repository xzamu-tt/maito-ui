# Vine Field

A text field for React that grows a vine from its edge when the value becomes valid.

[Live demo](https://maito.dev/components/vine-form) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/vine-form.json
```

By hand: copy this folder to `components/maito/vine-form/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { VineForm } from "@/components/maito/vine-form/VineForm";

<VineForm />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `stroke` | Stroke | `"bold" \| "fine"` | `"fine"` | "fine", "bold" | Thin or thick vine strokes. One of: fine, bold. |
| `fill` | Fill | `number` | `0` | counter, +1 per press | Fill the field with a sample handle. A counter. Each increase runs the action once. |
| `clear` | Clear | `number` | `0` | counter, +1 per press | Clear the field. A counter. Each increase runs the action once. |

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
