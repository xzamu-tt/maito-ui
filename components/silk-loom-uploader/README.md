# Silk Loom Uploader

A multi-file upload progress for React where each file is a thread weaving across a small cloth that turns to the accent gradient when all are done.

[Live demo](https://maito.dev/components/silk-loom-uploader) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/silk-loom-uploader.json
```

By hand: copy this folder to `components/maito/silk-loom-uploader/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { SilkLoomUploader } from "@/components/maito/silk-loom-uploader/SilkLoomUploader";

<SilkLoomUploader />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `files` | Files | `number` | `6` | 3–9 | How many simulated files start on the loom. From 3 to 9. |
| `failures` | Failures | `number` | `1` | 0–2 | How many files snap partway through. From 0 to 2. |
| `speed` | Speed | `"normal" \| "slow" \| "fast"` | `"normal"` | "slow", "normal", "fast" | How fast the cloth is woven. One of: slow, normal, fast. |
| `replay` | Replay | `number` | `0` | counter, +1 per press | Weave the queue again from scratch. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |
| `names` | — | `string[]` | — | — | File names shown on the threads, reused in order. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
