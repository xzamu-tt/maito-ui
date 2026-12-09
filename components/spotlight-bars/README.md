# Spotlight Bars

A daily bar chart slider for React where the chosen bar lifts into an aurora gradient and a value pill springs over to it.

[Live demo](https://maito.dev/components/spotlight-bars) · Slide interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/spotlight-bars.json
```

By hand: copy this folder to `components/maito/spotlight-bars/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { SpotlightBars } from "@/components/maito/spotlight-bars/SpotlightBars";

<SpotlightBars />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `range` | Range | `SpotlightBarsRange` | `"week"` | "week", "month" | Number of days shown. One of: week, month. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
