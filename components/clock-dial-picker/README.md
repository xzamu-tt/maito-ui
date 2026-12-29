# Clock Dial Picker

A round clock dial for React: tap the face or drag the knob to pick a time, then fine tune it with five minute and AM or PM buttons.

[Live demo](https://maito.dev/components/clock-dial-picker) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/clock-dial-picker.json
```

By hand: copy this folder to `components/maito/clock-dial-picker/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ClockDialPicker } from "@/components/maito/clock-dial-picker/ClockDialPicker";

<ClockDialPicker />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `time` | Time | `number` | `630` | 0–1425 | Time of day in minutes after midnight. From 0 to 1425. |
| `className` | — | `string` | — | — |  |
| `onChange` | — | `(time: number) => void` | — | — | Called with minutes after midnight when a time is picked. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
