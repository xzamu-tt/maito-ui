# Tide Gauge

A usage meter for React that shows a level as water in a tank, with a percentage label floating on the surface.

[Live demo](https://maito.dev/components/tide-gauge) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/tide-gauge.json
```

By hand: copy this folder to `components/maito/tide-gauge/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { TideGauge } from "@/components/maito/tide-gauge/TideGauge";

<TideGauge />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `value` | Used | `number` | `14` | 0–20 | Amount used, out of 20. From 0 to 20. |
| `className` | — | `string` | — | — |  |
| `max` | — | `number` | `20` | — | Capacity. |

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
