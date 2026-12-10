# Fan-Out Picker

A multi-select for React where each selected tile draws an accent line from one shared origin and lands with a spring.

[Live demo](https://maito.dev/components/fan-out-picker) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/fan-out-picker.json
```

By hand: copy this folder to `components/maito/fan-out-picker/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { FanOutPicker } from "@/components/maito/fan-out-picker/FanOutPicker";

<FanOutPicker />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `set` | Destinations | `FanOutSet` | `"social"` | "social", "team", "deploy" | Social channels, teammates or deploy targets. One of: social, team, deploy. |
| `selected` | Selected | `number` | `3` | 0–6 | How many destinations are selected. From 0 to 6. |
| `reset` | Reset | `number` | `0` | counter, +1 per press | Restores the selection. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |
| `items` | — | `FanOutItem[]` | — | — | Destinations to show in place of the set; the first ones start selected. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
