# Pace Streaks

A rate meter for React where speed streaks trail a dot: more and longer streaks for a faster pace, aurora once the pace is on target.

[Live demo](https://maito.dev/components/pace-streaks) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/pace-streaks.json
```

By hand: copy this folder to `components/maito/pace-streaks/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { PaceStreaks } from "@/components/maito/pace-streaks/PaceStreaks";

<PaceStreaks />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `pace` | Pace | `number` | `110` | 0–220 | Current rate. From 0 to 220. |
| `target` | Target | `number` | `140` | 40–220 | Rate that counts as on target. From 40 to 220. |
| `max` | Full | `number` | `220` | 100–400 | Rate that gives full-length streaks. From 100 to 400. |
| `unit` | Unit | `string` | `"/min"` | up to 6 characters | Small text after the number. Up to 6 characters. |
| `ariaLabel` | — | `string` | `"Current pace"` | — |  |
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
