# Connector Grid Meter

A capacity meter for React: a grid of four-armed connector pieces that turn from a plus into a lit cross, one per unit.

[Live demo](https://maito.dev/components/connector-grid-meter) · Slide interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/connector-grid-meter.json
```

By hand: copy this folder to `components/maito/connector-grid-meter/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ConnectorGridMeter } from "@/components/maito/connector-grid-meter/ConnectorGridMeter";

<ConnectorGridMeter />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `value` | Taken | `number` | `7` | 0–24 | Pieces switched on. From 0 to 24. |
| `capacity` | Capacity | `number` | `12` | 12–24 | Total pieces: 12 or 24. From 12 to 24. |
| `ariaLabel` | — | `string` | `"Seats taken"` | — |  |
| `onChange` | — | `(value: number) => void` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
