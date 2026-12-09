# Lava Queue

A place-in-line lamp for React: press it and the front blob dips, rises and melts away while the rest spring up and your count rolls down.

[Live demo](https://maito.dev/components/lava-queue) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/lava-queue.json
```

By hand: copy this folder to `components/maito/lava-queue/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { LavaQueue } from "@/components/maito/lava-queue/LavaQueue";

<LavaQueue />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `ahead` | Ahead | `number` | `6` | 0–12 | People ahead of you when the line starts. From 0 to 12. |
| `serve` | Serve next | `number` | `0` | counter, +1 per press | Serve the person at the front of the line. A counter. Each increase runs the action once. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
