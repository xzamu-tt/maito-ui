# Effector Lens Calendar

A year of daily activity as small isometric columns; a round lens lifts the days under the cursor and a click picks them as a range.

[Live demo](https://maito.dev/components/effector-lens-calendar) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/effector-lens-calendar.json
```

By hand: copy this folder to `components/maito/effector-lens-calendar/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { EffectorLensCalendar } from "@/components/maito/effector-lens-calendar/EffectorLensCalendar";

<EffectorLensCalendar />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `radius` | Lens size | `number` | `46` | 16–120 | Radius of the lens in pixels. From 16 to 120. |
| `seed` | Data | `number` | `11` | 1–40 | Seed of the simulated year of activity. From 1 to 40. |
| `clear` | Clear | `number` | `0` | counter, +1 per press | Clears the picked range. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |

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
