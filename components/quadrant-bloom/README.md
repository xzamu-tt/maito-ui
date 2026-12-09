# Quadrant Bloom

A priority matrix for React drawn as four petals of rings, with a dot per task that you drag or throw between quadrants.

[Live demo](https://maito.dev/components/quadrant-bloom) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/quadrant-bloom.json
```

By hand: copy this folder to `components/maito/quadrant-bloom/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { QuadrantBloom } from "@/components/maito/quadrant-bloom/QuadrantBloom";

<QuadrantBloom />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `shape` | Shape | `QuadrantBloomShape` | `"petals"` | "petals", "squares" | Round petals or rounded squares. One of: petals, squares. |
| `count` | Tasks | `number` | `13` | 0–19 | Number of simulated tasks shown. From 0 to 19. |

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
