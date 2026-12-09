# Share Splitter

A share ring for React: drag a divider to move percentage points between two neighbours while the selected share glows and its amount rolls.

[Live demo](https://maito.dev/components/share-splitter) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/share-splitter.json
```

By hand: copy this folder to `components/maito/share-splitter/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ShareSplitter } from "@/components/maito/share-splitter/ShareSplitter";

<ShareSplitter />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `total` | Total | `number` | `1250` | 50–5000 | The amount being split, in dollars. From 50 to 5000. |
| `equalize` | Equal parts | `number` | `0` | counter, +1 per press | Spring every share to the same percentage. A counter. Each increase runs the action once. |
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
