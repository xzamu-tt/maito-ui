# Tenure Rings

A tenure chart for React drawn as tree rings: one ring per year, thickness by activity, and the ring you pick lifts off the trunk.

[Live demo](https://maito.dev/components/tenure-rings) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/tenure-rings.json
```

By hand: copy this folder to `components/maito/tenure-rings/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { TenureRings } from "@/components/maito/tenure-rings/TenureRings";

<TenureRings />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `mode` | Contour | `"exact" \| "natural"` | `"natural"` | "natural", "exact" | Wavy like wood, or exact circles. One of: natural, exact. |
| `years` | Years | `number` | `6` | 1–18 | One ring per year. From 1 to 18. |
| `progress` | Progress | `number` | `60` | 0–100 | How far the current year has run, in percent. From 0 to 100. |
| `startYear` | — | `number` | — | — | Year of the first ring. |
| `values` | — | `number[]` | — | — | Activity per year, oldest first; one ring each. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
