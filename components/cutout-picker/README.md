# Cutout Picker

A multi-select grid for React where each picked tile is traced by a dashed cut line and springs up out of the sheet.

[Live demo](https://maito.dev/components/cutout-picker) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/cutout-picker.json
```

By hand: copy this folder to `components/maito/cutout-picker/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { CutoutPicker } from "@/components/maito/cutout-picker/CutoutPicker";

<CutoutPicker />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `max` | Limit | `number` | `4` | 1–9 | How many items can be picked. From 1 to 9. |
| `className` | — | `string` | — | — |  |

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
