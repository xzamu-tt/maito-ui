# Water Drop Dial

A number picker for React where large values slide along a tape through a white drop that leans, squashes and settles on each pick.

[Live demo](https://maito.dev/components/water-drop-dial) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/water-drop-dial.json
```

By hand: copy this folder to `components/maito/water-drop-dial/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { WaterDropDial } from "@/components/maito/water-drop-dial/WaterDropDial";

<WaterDropDial />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `variant` | Values | `Variant` | `"focus"` | "focus", "table" | Minutes for a focus timer, or guests for a booking. One of: focus, table. |
| `index` | Value | `number` | `4` | 0–9 | Index of the chosen value, starting at 0. From 0 to 9. |
| `className` | — | `string` | — | — |  |
| `onChange` | — | `(value: number) => void` | — | — |  |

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
