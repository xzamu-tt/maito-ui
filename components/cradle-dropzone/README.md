# Cradle Dropzone

A file dropzone for React whose round core leans toward the dragged file, dips when it catches it, fills while it uploads and confirms with a check.

[Live demo](https://maito.dev/components/cradle-dropzone) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/cradle-dropzone.json
```

By hand: copy this folder to `components/maito/cradle-dropzone/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { CradleDropzone } from "@/components/maito/cradle-dropzone/CradleDropzone";

<CradleDropzone />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `"md" \| "sm"` | `"md"` | "md", "sm" | Large or small dropzone. One of: md, sm. |
| `maxFiles` | Max files | `number` | `5` | 1–8 | Files accepted at most. From 1 to 8. |
| `maxMb` | Max size | `number` | `10` | 1–20 | Largest file in MB. From 1 to 20. |
| `add` | Drop file | `number` | `0` | counter, +1 per press | Drop a sample file. A counter. Each increase runs the action once. |
| `onChange` | — | `(files: CradleFile[]) => void` | — | — |  |
| `onUpload` | — | `(file: CradleFileSource, report: (p: number)...` | — | — | Uploads one file; call report(0..1). Without it the upload is simulated. |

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
