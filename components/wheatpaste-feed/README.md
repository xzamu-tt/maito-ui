# Wheatpaste Feed

An announcement card for React that you dismiss by peeling it off by a corner, which reveals the next one underneath.

[Live demo](https://maito.dev/components/wheatpaste-feed) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/wheatpaste-feed.json
```

By hand: copy this folder to `components/maito/wheatpaste-feed/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { WheatpasteFeed } from "@/components/maito/wheatpaste-feed/WheatpasteFeed";

<WheatpasteFeed />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `tear` | Peel | `number` | `0` | counter, +1 per press | Peel off the top card. A counter. Each increase runs the action once. |
| `ariaLabel` | — | `string` | `"Announcements"` | — |  |
| `className` | — | `string` | — | — |  |
| `posters` | — | `PosterSource[]` | — | — | Announcements, shown one at a time, in order. |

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
