# Water Level Meter

A vertical level slider for React: a card that fills with a purple liquid whose wavy surface springs to the percent you drag to.

[Live demo](https://maito.dev/components/water-level-meter) · Slide interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/water-level-meter.json
```

By hand: copy this folder to `components/maito/water-level-meter/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { WaterLevelMeter } from "@/components/maito/water-level-meter/WaterLevelMeter";

<WaterLevelMeter />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `value` | Level | `number` | `68` | 0–100 | Percent filled. From 0 to 100. |
| `size` | Size | `WaterLevelMeterSize` | `"tall"` | "tall", "short" | Tall card or a short one. One of: tall, short. |
| `label` | Label | `string` | `"Storage"` | up to 16 characters | Text above the percent. Up to 16 characters. |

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
