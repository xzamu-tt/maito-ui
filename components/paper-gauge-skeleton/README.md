# Paper Gauge Skeleton

A React metric gauge that waits as a flat skeleton, then springs its segments up and rolls the figure in when the data lands.

[Live demo](https://maito.dev/components/paper-gauge-skeleton) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/paper-gauge-skeleton.json
```

By hand: copy this folder to `components/maito/paper-gauge-skeleton/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { PaperGaugeSkeleton } from "@/components/maito/paper-gauge-skeleton/PaperGaugeSkeleton";

<PaperGaugeSkeleton />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `loading` | Loading | `boolean` | `false` | true / false | Show the flat skeleton or the loaded gauge. True or false. |
| `value` | Value | `number` | `6.5` | 0–8 | The figure the gauge shows. From 0 to 8. |
| `max` | Max | `number` | `8` | 4–12 | The value that fills the whole track. From 4 to 12. |
| `unit` | Unit | `string` | `"h"` | up to 4 characters | Short unit after the figure. Up to 4 characters. |
| `label` | Label | `string` | `"Focus today"` | up to 20 characters | Name of the metric. Up to 20 characters. |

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
