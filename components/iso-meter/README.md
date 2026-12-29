# Iso Meter

An isometric cube meter for React: slide sideways, tap a cell or use the big plus and minus buttons to set the count.

[Live demo](https://maito.dev/components/iso-meter) · Slide interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/iso-meter.json
```

By hand: copy this folder to `components/maito/iso-meter/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { IsoMeter } from "@/components/maito/iso-meter/IsoMeter";

<IsoMeter />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `label` | Label | `string` | `"Seats"` | up to 24 characters | Accessible name of the meter. Up to 24 characters. |
| `value` | Value | `number` | `7` | 0–30 | Number of filled units. From 0 to 30. |
| `onValueChange` | — | `(value: number) => void` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
