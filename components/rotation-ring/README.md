# Rotation Ring

A 3D ring of name tiles for React that you spin or tap to hand the turn to the next person, with a spring that winds up, swings round and settles.

[Live demo](https://maito.dev/components/rotation-ring) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/rotation-ring.json
```

By hand: copy this folder to `components/maito/rotation-ring/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { RotationRing } from "@/components/maito/rotation-ring/RotationRing";

<RotationRing />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `turn` | On duty | `number` | `0` | 0–9 | Index of the person on duty, starting at 0. From 0 to 9. |
| `pass` | Pass turn | `number` | `0` | counter, +1 per press | Hand the turn to the next person. A counter. Each increase runs the action once. |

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
