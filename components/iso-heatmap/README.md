# Iso Heatmap

An activity heatmap for React that draws each day as an isometric tower of cubes and lifts the day you point at.

[Live demo](https://maito.dev/components/iso-heatmap) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/iso-heatmap.json
```

By hand: copy this folder to `components/maito/iso-heatmap/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { IsoHeatmap } from "@/components/maito/iso-heatmap/IsoHeatmap";

<IsoHeatmap />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `weeks` | Weeks | `number` | `16` | 6–20 | How many weeks the field covers. From 6 to 20. |
| `ariaLabel` | — | `string` | `"Activity by day"` | — | Accessible name of the field. |
| `endDate` | — | `string` | `"2026-12-07"` | — | Last day shown, as YYYY-MM-DD. Fixed by default so render is deterministic. |
| `seed` | — | `number` | `7` | — | Seed for the sample data. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
