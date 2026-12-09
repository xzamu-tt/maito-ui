# Condense Stepper

A number stepper for React: minus and plus roll the digit on a spring, with a small counter-move first and a stretch at the limits.

[Live demo](https://maito.dev/components/condense-form) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/condense-form.json
```

By hand: copy this folder to `components/maito/condense-form/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { CondenseForm } from "@/components/maito/condense-form/CondenseForm";

<CondenseForm />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `CondenseFormSize` | `"regular"` | "regular", "compact" | Regular or a tighter compact layout. One of: regular, compact. |
| `label` | Label | `string` | `"Guests"` | up to 14 characters | One word under the number. Up to 14 characters. |
| `value` | Value | `number` | `2` | 1–12 | The number it rolls to. From 1 to 12. |
| `min` | Minimum | `number` | `1` | 0–5 | Lowest number allowed. From 0 to 5. |
| `max` | Maximum | `number` | `12` | 6–99 | Highest number allowed. From 6 to 99. |
| `ariaLabel` | — | `string` | — | — |  |
| `className` | — | `string` | — | — |  |
| `onChange` | — | `(value: number) => void` | — | — |  |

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
