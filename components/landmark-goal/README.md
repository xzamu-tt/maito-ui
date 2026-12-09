# Landmark Goal

A goal meter for React where a landmark silhouette sharpens out of a violet haze as the saved amount grows.

[Live demo](https://maito.dev/components/landmark-goal) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/landmark-goal.json
```

By hand: copy this folder to `components/maito/landmark-goal/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { LandmarkGoal } from "@/components/maito/landmark-goal/LandmarkGoal";

<LandmarkGoal />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `landmark` | Landmark | `LandmarkGoalShape` | `"tower"` | "tower", "peak", "home" | Shape that sharpens out of the haze. One of: tower, peak, home. |
| `count` | Deposits | `number` | `10` | 0–16 | How many contributions have been made. From 0 to 16. |
| `goal` | Goal | `number` | `25000` | 10000–50000 | Target amount. From 10000 to 50000. |
| `currency` | Currency | `string` | `"$"` | up to 3 characters | Symbol before amounts. Up to 3 characters. |
| `amounts` | — | `number[]` | — | — | Contribution amounts, in order. The sum is capped at the goal. |
| `ariaLabel` | — | `string` | `""` | — |  |
| `className` | — | `string` | `""` | — |  |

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
