# Heat Gauge

A value gauge for React: a field of dots warms from pale violet to indigo around a quiet center that holds the number.

[Live demo](https://maito.dev/components/heat-gauge) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/heat-gauge.json
```

By hand: copy this folder to `components/maito/heat-gauge/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { HeatGauge } from "@/components/maito/heat-gauge/HeatGauge";

<HeatGauge />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `value` | Value | `number` | `64` | 0–100 | Value from 0 to 100. From 0 to 100. |
| `pitch` | Dot spacing | `number` | `6` | 4–10 | Space between dots, in pixels. From 4 to 10. |
| `title` | Title | `string` | `"Load"` | up to 16 characters | Label above the number. Up to 16 characters. |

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
