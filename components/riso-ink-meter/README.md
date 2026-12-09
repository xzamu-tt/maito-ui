# Riso Ink Meter

A vertical level slider for React where purple halftone dots fill a white tank up to a wavy shoreline.

[Live demo](https://maito.dev/components/riso-ink-meter) · Slide interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/riso-ink-meter.json
```

By hand: copy this folder to `components/maito/riso-ink-meter/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { RisoInkMeter } from "@/components/maito/riso-ink-meter/RisoInkMeter";

<RisoInkMeter />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `value` | Used | `number` | `38` | 0–100 | Amount used. From 0 to 100. |
| `max` | Capacity | `number` | `50` | 10–100 | Capacity of the tank. From 10 to 100. |
| `unit` | Unit | `string` | `"GB"` | up to 8 characters | Unit after the number. Up to 8 characters. |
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
