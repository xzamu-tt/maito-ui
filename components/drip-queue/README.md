# Drip Queue

A pending-count drop for React: each new item falls in as a bead, the drop stretches to meet it, squashes on impact and the number rolls up.

[Live demo](https://maito.dev/components/drip-queue) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/drip-queue.json
```

By hand: copy this folder to `components/maito/drip-queue/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { DripQueue } from "@/components/maito/drip-queue/DripQueue";

<DripQueue />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `count` | Items | `number` | `7` | 0–99 | How many items are pending at the start. From 0 to 99. |
| `drip` | Drip | `number` | `0` | counter, +1 per press | Let one more item fall in. A counter. Each increase runs the action once. |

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
