# Ball In Court

A whose-turn pill for React where a ball leaps in an arc to the side that owes the next reply.

[Live demo](https://maito.dev/components/ball-in-court) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/ball-in-court.json
```

By hand: copy this folder to `components/maito/ball-in-court/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { BallInCourt } from "@/components/maito/ball-in-court/BallInCourt";

<BallInCourt />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `hit` | Pass | `number` | `0` | counter, +1 per press | Passes the ball to the other side. A counter. Each increase runs the action once. |
| `you` | Side A | `string` | `"You"` | up to 12 characters | Name of the first side. Up to 12 characters. |
| `them` | Side B | `string` | `"Legal"` | up to 12 characters | Name of the second side. Up to 12 characters. |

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
