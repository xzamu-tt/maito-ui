# Activity Tunnel

An hourly activity heatmap for React rolled into a tunnel: each ring is a day, each rhombus an hour, and the wheel flies you into the past.

[Live demo](https://maito.dev/components/activity-tunnel) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/activity-tunnel.json
```

By hand: copy this folder to `components/maito/activity-tunnel/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ActivityTunnel } from "@/components/maito/activity-tunnel/ActivityTunnel";

<ActivityTunnel />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `days` | Days | `number` | `14` | 7–30 | Rings in the tunnel, one per day. From 7 to 30. |
| `rhythm` | Rhythm | `ActivityTunnelRhythm` | `"day"` | "day", "night", "always" | Shape of the simulated day. One of: day, night, always. |
| `unit` | Unit | `string` | `"events"` | up to 12 characters | Word after each value for screen readers. Up to 12 characters. |
| `ariaLabel` | — | `string` | `"Activity by hour"` | — |  |
| `className` | — | `string` | — | — |  |
| `data` | — | `number[][]` | — | — | Your own counts: data[0] is today, data[1] yesterday, each with 24 hourly values. |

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
