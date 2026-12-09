# Peek-Over Profile

A row of overlapping faces for React where a face dips, peeks up and opens one shared name card that glides between people.

[Live demo](https://maito.dev/components/peek-over-profile) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/peek-over-profile.json
```

By hand: copy this folder to `components/maito/peek-over-profile/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { PeekOverProfile } from "@/components/maito/peek-over-profile/PeekOverProfile";

<PeekOverProfile />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `group` | Group | `PeekGroup` | `"likes"` | "likes", "team" | Which group of people the row shows. One of: likes, team. |
| `visible` | Faces | `number` | `4` | 3–5 | How many faces the row shows. From 3 to 5. |
| `delay` | Hover delay | `number` | `250` | 0–600 ms | How long the pointer rests on a face before the card opens. From 0 ms to 600 ms. |
| `className` | — | `string` | — | — |  |
| `groups` | — | `Record<string, PeekGroupData>` | — | — | Replace the built-in groups. |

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
