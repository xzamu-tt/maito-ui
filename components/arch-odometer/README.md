# Arch Odometer

A quantity stepper for React whose digits roll like a mechanical odometer on a spring, by button, keyboard or drag.

[Live demo](https://maito.dev/components/arch-odometer) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/arch-odometer.json
```

By hand: copy this folder to `components/maito/arch-odometer/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ArchOdometer } from "@/components/maito/arch-odometer/ArchOdometer";

<ArchOdometer />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `max` | Maximum | `number` | `120` | 10–10000 | Highest value; it also sets how many digits show. From 10 to 10000. |
| `className` | — | `string` | — | — |  |
| `defaultValue` | — | `number` | `8` | — |  |
| `label` | — | `string` | `"Quantity"` | — |  |
| `min` | — | `number` | `0` | — |  |
| `onChange` | — | `(value: number) => void` | — | — |  |
| `step` | — | `number` | `1` | — |  |
| `value` | — | `number` | — | — |  |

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
