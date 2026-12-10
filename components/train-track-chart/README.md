# Train Track Chart

An oval donut chart for React where a bead rides the track to the chosen segment and the amount rolls in the middle.

[Live demo](https://maito.dev/components/train-track-chart) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/train-track-chart.json
```

By hand: copy this folder to `components/maito/train-track-chart/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { TrainTrackChart } from "@/components/maito/train-track-chart/TrainTrackChart";

<TrainTrackChart />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `period` | Period | `"month" \| "year"` | `"month"` | "month", "year" | Which period of data to show. One of: month, year. |
| `selected` | Selected | `number` | `0` | 0–3 | Index of the chosen category, starting at 0. From 0 to 3. |
| `categories` | — | `string[]` | — | — | Category names, one per segment. |
| `values` | — | `TrainTrackValues` | — | — | Amounts per category for each period, in the same order as categories. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
