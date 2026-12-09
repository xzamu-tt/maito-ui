# Scratch History

A version dial for React: turn the disc to scrub through versions; it keeps its speed on release and springs onto a groove.

[Live demo](https://maito.dev/components/scratch-history) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/scratch-history.json
```

By hand: copy this folder to `components/maito/scratch-history/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ScratchHistory } from "@/components/maito/scratch-history/ScratchHistory";

<ScratchHistory />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Disc | `ScratchHistorySize` | `"large"` | "large", "small" | A large disc or a small one. One of: large, small. |
| `version` | Version | `number` | `19` | 1–22 | Version the disc rests on. From 1 to 22. |
| `className` | — | `string` | `""` | — |  |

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
