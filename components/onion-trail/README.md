# Onion Trail

A version trail for React: the current version leads and earlier ones shrink and fade behind it; press one to fly it back to the front.

[Live demo](https://maito.dev/components/onion-trail) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/onion-trail.json
```

By hand: copy this folder to `components/maito/onion-trail/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { OnionTrail } from "@/components/maito/onion-trail/OnionTrail";

<OnionTrail />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `edit` | Edit | `number` | `0` | counter, +1 per press | Saves a new version. A counter. Each increase runs the action once. |
| `undo` | Undo | `number` | `0` | counter, +1 per press | Restores the previous version. A counter. Each increase runs the action once. |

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
