# Follow-Along Text

A read-along passage for React: an aurora marker springs from word to word at a reading pace, and tapping any word jumps there.

[Live demo](https://maito.dev/components/follow-along-text) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/follow-along-text.json
```

By hand: copy this folder to `components/maito/follow-along-text/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { FollowAlongText } from "@/components/maito/follow-along-text/FollowAlongText";

<FollowAlongText />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `playing` | Playing | `boolean` | `true` | true / false | Run or pause the reading clock. True or false. |
| `prev` | Previous phrase | `number` | `0` | counter, +1 per press | Jump to the start of this phrase, or to the one before. A counter. Each increase runs the action once. |
| `next` | Next phrase | `number` | `0` | counter, +1 per press | Jump to the start of the next phrase. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |
| `script` | — | `string` | — | — | The passage to read along. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
