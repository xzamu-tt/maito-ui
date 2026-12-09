# Discard Trail

A React list where a discarded row drops into a trail of chips below it, and one click on a chip sends it back to its place.

[Live demo](https://maito.dev/components/discard-trail) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/discard-trail.json
```

By hand: copy this folder to `components/maito/discard-trail/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { DiscardTrail } from "@/components/maito/discard-trail/DiscardTrail";

<DiscardTrail />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `discard` | Discard | `number` | `0` | counter, +1 per press | Discards the last item in the list. A counter. Each increase runs the action once. |
| `restore` | Restore | `number` | `0` | counter, +1 per press | Restores the latest discarded item. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |
| `items` | — | `DiscardItem[]` | — | — | The first four start in the list, the rest in the trail. |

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
