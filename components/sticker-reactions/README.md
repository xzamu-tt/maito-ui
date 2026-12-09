# Sticker Reactions

A reaction pill for React with a heart sticker that peels up on press, slaps down tilted in an aurora fill and rolls its count.

[Live demo](https://maito.dev/components/sticker-reactions) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/sticker-reactions.json
```

By hand: copy this folder to `components/maito/sticker-reactions/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { StickerReactions } from "@/components/maito/sticker-reactions/StickerReactions";

<StickerReactions />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `StickerReactionsSize` | `"large"` | "large", "compact" | A large pill or a compact one. One of: large, compact. |
| `add` | Add reaction | `number` | `0` | counter, +1 per press | Adds one reaction from someone else. A counter. Each increase runs the action once. |
| `remove` | Remove reaction | `number` | `0` | counter, +1 per press | Removes one reaction from someone else. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |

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
