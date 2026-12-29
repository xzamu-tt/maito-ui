# Dye Roll Picker

A hue picker for React: one roll printed with the color wheel that you swipe sideways or tap, and it settles under a lens.

[Live demo](https://maito.dev/components/dye-roll-picker) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/dye-roll-picker.json
```

By hand: copy this folder to `components/maito/dye-roll-picker/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { DyeRollPicker } from "@/components/maito/dye-roll-picker/DyeRollPicker";

<DyeRollPicker />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `defaultValue` | — | `string` | `"#3D7798"` | — |  |
| `label` | — | `string` | `"Color"` | — |  |
| `onChange` | — | `(hex: string) => void` | — | — |  |
| `value` | — | `string` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
