# Presence Penumbra

A presence avatar for React with a dithered halo that springs out in aurora purple when the person becomes active and thins as they go quiet.

[Live demo](https://maito.dev/components/presence-penumbra) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/presence-penumbra.json
```

By hand: copy this folder to `components/maito/presence-penumbra/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { PresencePenumbra } from "@/components/maito/presence-penumbra/PresencePenumbra";

<PresencePenumbra />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `PresencePenumbraSize` | `"m"` | "s", "m", "l" | Avatar size. One of: s, m, l. |
| `ping` | Ping | `number` | `0` | counter, +1 per press | Wake the avatar. A counter. Each increase runs the action once. |
| `ariaLabel` | — | `string` | `""` | — |  |
| `className` | — | `string` | — | — |  |
| `name` | — | `string` | `"Lucía P"` | — | Person shown by the avatar. |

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
