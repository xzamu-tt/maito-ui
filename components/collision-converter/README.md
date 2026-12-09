# Collision Converter

A unit converter slider for React whose handle is split in two halves, one per unit, that collide and light a seam when both values match exactly.

[Live demo](https://maito.dev/components/collision-converter) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/collision-converter.json
```

By hand: copy this folder to `components/maito/collision-converter/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { CollisionConverter } from "@/components/maito/collision-converter/CollisionConverter";

<CollisionConverter />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `mode` | Units | `Mode` | `"size"` | "size", "temp", "weight" | Which pair of units the handle converts between. One of: size, temp, weight. |
| `increase` | Step up | `number` | `0` | counter, +1 per press | Step the left unit up by one. A counter. Each increase runs the action once. |
| `decrease` | Step down | `number` | `0` | counter, +1 per press | Step the left unit down by one. A counter. Each increase runs the action once. |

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
