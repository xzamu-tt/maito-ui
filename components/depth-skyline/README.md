# Depth Skyline

A time-series bar chart for React where older periods recede in perspective and the bar in front lights up in an aurora gradient.

[Live demo](https://maito.dev/components/depth-skyline) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/depth-skyline.json
```

By hand: copy this folder to `components/maito/depth-skyline/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { DepthSkyline } from "@/components/maito/depth-skyline/DepthSkyline";

<DepthSkyline />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `metric` | Metric | `DepthSkylineMetric` | `"visits"` | "visits", "sales", "commits" | Which simulated weekly series to show. One of: visits, sales, commits. |
| `periods` | Periods | `number` | `24` | 8–40 | How many weeks the series has. From 8 to 40. |
| `front` | Front layer | `number` | `4` | 1–6 | How many recent weeks stay at full tint. From 1 to 6. |
| `depth` | Depth | `number` | `14` | 6–24 | How many weeks fit before the past fades out. From 6 to 24. |
| `data` | — | `DepthPoint[]` | — | — | Your own series, oldest first. Replaces the simulated one. |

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
