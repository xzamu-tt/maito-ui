# Drum Picker

A time or day picker for React whose values turn around a drum as you tap, drag sideways, scroll or press the arrows.

[Live demo](https://maito.dev/components/drum-picker) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/drum-picker.json
```

By hand: copy this folder to `components/maito/drum-picker/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { DrumPicker } from "@/components/maito/drum-picker/DrumPicker";

<DrumPicker />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `scale` | Scale | `DrumPickerScale` | `"hour"` | "hour", "day" | Half-hour slots or days. One of: hour, day. |
| `className` | — | `string` | — | — |  |
| `onChange` | — | `(option: string) => void` | — | — | Called with the chosen option. |
| `options` | — | `string[]` | — | — | Option labels to pick from; replaces the scale's generated list. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
