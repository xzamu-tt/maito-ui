# Capacity Pillars

A capacity slider for React drawn as one pillar of seats that fill on a spring as you drag, with a rolling count.

[Live demo](https://maito.dev/components/capacity-pillars) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/capacity-pillars.json
```

By hand: copy this folder to `components/maito/capacity-pillars/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { CapacityPillars } from "@/components/maito/capacity-pillars/CapacityPillars";

<CapacityPillars />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `capacity` | Capacity | `number` | `24` | 8–40 | Seats in the pillar. The count scales with it. From 8 to 40. |
| `count` | Filled seats | `number` | `18` | 0–40 | Sets how many seats are filled. From 0 to 40. |
| `ariaLabel` | — | `string` | `"Room occupancy"` | — |  |
| `onChange` | — | `(count: number) => void` | — | — | Called after every change with the new count. |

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
