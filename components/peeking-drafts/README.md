# Peeking Drafts

A version history for React that lives behind the card: older drafts peek out as edges, and you pull one over the card to restore it.

[Live demo](https://maito.dev/components/peeking-drafts) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/peeking-drafts.json
```

By hand: copy this folder to `components/maito/peeking-drafts/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { PeekingDrafts } from "@/components/maito/peeking-drafts/PeekingDrafts";

<PeekingDrafts />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `count` | Versions | `number` | `4` | 1–5 | How many older versions sit behind the card. From 1 to 5. |
| `title` | Title | `string` | `"Launch note"` | up to 20 characters | Heading on every sheet. Up to 20 characters. |
| `ariaLabel` | — | `string` | `"Version history"` | — |  |
| `drafts` | — | `Draft[]` | — | — | Newest first. The first draft starts as the current card. |
| `onRestore` | — | `(id: string) => void` | — | — | Called with the id of a restored draft. |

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
