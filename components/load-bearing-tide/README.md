# Load-Bearing Tide

A vertical tide slider for React: drag the level and the water follows, ripples with your speed, and settles flat on release.

[Live demo](https://maito.dev/components/load-bearing-tide) · Slide interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/load-bearing-tide.json
```

By hand: copy this folder to `components/maito/load-bearing-tide/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { LoadBearingTide } from "@/components/maito/load-bearing-tide/LoadBearingTide";

<LoadBearingTide />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `tide` | Tide | `number` | `55` | 0–100 | Where the level starts, in percent. From 0 to 100. |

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
