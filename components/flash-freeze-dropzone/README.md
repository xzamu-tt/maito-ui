# Flash Freeze Dropzone

A file upload tile for React where a liquid blob firms into a rounded square as the upload advances and flash-freezes into an aurora tile when it finishes.

[Live demo](https://maito.dev/components/flash-freeze-dropzone) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/flash-freeze-dropzone.json
```

By hand: copy this folder to `components/maito/flash-freeze-dropzone/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { FlashFreezeDropzone } from "@/components/maito/flash-freeze-dropzone/FlashFreezeDropzone";

<FlashFreezeDropzone />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `add` | Add file | `number` | `0` | counter, +1 per press | Uploads a sample file. A counter. Each increase runs the action once. |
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
