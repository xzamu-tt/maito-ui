# Corner Door

A presence stack for React where each new person hops out of a round door button and lands in the row.

[Live demo](https://maito.dev/components/corner-door) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/corner-door.json
```

By hand: copy this folder to `components/maito/corner-door/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { CornerDoor } from "@/components/maito/corner-door/CornerDoor";

<CornerDoor />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `join` | Join | `number` | `0` | counter, +1 per press | Lets one more person in. A counter. Each increase runs the action once. |
| `leave` | Leave | `number` | `0` | counter, +1 per press | Lets the newest person out. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |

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
