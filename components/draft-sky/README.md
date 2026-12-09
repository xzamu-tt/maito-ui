# Draft Sky

A message field for React that keeps unsent text as pills above it: leave the field and the text rises into a pill; tap a pill and it drops back in.

[Live demo](https://maito.dev/components/draft-sky) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/draft-sky.json
```

By hand: copy this folder to `components/maito/draft-sky/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { DraftSky } from "@/components/maito/draft-sky/DraftSky";

<DraftSky />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `drafts` | Drafts | `number` | `4` | 0–6 | How many sample drafts start above the field. From 0 to 6. |
| `placeholder` | Placeholder | `string` | `"Write a message"` | up to 32 characters | Hint inside the empty field. Up to 32 characters. |
| `reset` | Reset | `number` | `0` | counter, +1 per press | Bring back the starting drafts. A counter. Each increase runs the action once. |
| `ariaLabel` | — | `string` | `"Message with drafts"` | — |  |
| `items` | — | `Draft[]` | — | — |  |
| `onSend` | — | `(text: string) => void` | — | — |  |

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
