# Crayon Correction

A corrected-value figure for React: press it and the old number steps back, gets struck through and the new number springs in.

[Live demo](https://maito.dev/components/crayon-correction) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/crayon-correction.json
```

By hand: copy this folder to `components/maito/crayon-correction/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { CrayonCorrection } from "@/components/maito/crayon-correction/CrayonCorrection";

<CrayonCorrection />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `value` | Value | `number` | `22` | 1–99 | The current number. Changing it strikes the old one. From 1 to 99. |
| `prefix` | Prefix | `string` | `"$"` | up to 3 characters | Text before each number, such as a currency sign. Up to 3 characters. |
| `change` | Change | `number` | `0` | counter, +1 per press | Make one more correction. A counter. Each increase runs the action once. |
| `ariaLabel` | — | `string` | `"Value correction"` | — |  |
| `className` | — | `string` | — | — |  |
| `format` | — | `(value: number) => string` | — | — | Custom number format. Overrides prefix. |
| `onChange` | — | `(value: number) => void` | — | — | Called with the new current value after a correction. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
