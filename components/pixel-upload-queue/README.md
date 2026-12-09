# Pixel Upload Queue

A segmented upload queue for React: each file fills a track of small segments, and a finished track ripples into a purple aurora.

[Live demo](https://maito.dev/components/pixel-upload-queue) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/pixel-upload-queue.json
```

By hand: copy this folder to `components/maito/pixel-upload-queue/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { PixelUploadQueue } from "@/components/maito/pixel-upload-queue/PixelUploadQueue";

<PixelUploadQueue />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `add` | Add file | `number` | `0` | counter, +1 per press | Queues another simulated file. A counter. Each increase runs the action once. |
| `speed` | Speed | `number` | `1.8` | 0.5–6 | Upload speed in megabytes per second. From 0.5 to 6. |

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
