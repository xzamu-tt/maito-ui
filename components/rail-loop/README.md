# Rail Loop

A ring of segments for React where a bead springs along the loop to the segment you pick and the figure in the middle rolls to its value.

[Live demo](https://maito.dev/components/rail-loop) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/rail-loop.json
```

By hand: copy this folder to `components/maito/rail-loop/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { RailLoop } from "@/components/maito/rail-loop/RailLoop";

<RailLoop />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `period` | Period | `string` | `"month"` | "month", "year" | Which set of values the ring shows. One of: month, year. |
| `selected` | Category | `number` | `0` | 0–3 | Which segment the bead rests on. From 0 to 3. |
| `currency` | Currency | `string` | `"$"` | up to 3 characters | Symbol shown before the figure. Up to 3 characters. |
| `categories` | — | `RailCategory[]` | — | — |  |
| `className` | — | `string` | — | — |  |
| `periods` | — | `RailPeriod[]` | — | — |  |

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
