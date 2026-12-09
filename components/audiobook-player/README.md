# Chapter Strip

A chapter strip for React: drag or tap the row of titles, and the chosen one springs to the center and stands upright.

[Live demo](https://maito.dev/components/audiobook-player) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/audiobook-player.json
```

By hand: copy this folder to `components/maito/audiobook-player/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { AudiobookPlayer } from "@/components/maito/audiobook-player/AudiobookPlayer";

<AudiobookPlayer />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `chapter` | Chapter | `number` | `1` | 0–4 | Selected chapter, from 0. From 0 to 4. |
| `ariaLabel` | — | `string` | `"Chapters"` | — |  |
| `chapters` | — | `Chapter[]` | — | — |  |
| `className` | — | `string` | — | — |  |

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
