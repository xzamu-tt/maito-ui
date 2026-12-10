# Curl Upload

An upload button for React with a curl that rolls up as the file uploads and turns to an accent gradient when it lands.

[Live demo](https://maito.dev/components/curl-upload-mane) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/curl-upload-mane.json
```

By hand: copy this folder to `components/maito/curl-upload-mane/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { CurlUploadMane } from "@/components/maito/curl-upload-mane/CurlUploadMane";

<CurlUploadMane />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `title` | File | `string` | `"brief.pdf"` | up to 24 characters | Name of the file on the button. Up to 24 characters. |
| `replay` | Replay | `number` | `0` | counter, +1 per press | Play the upload again. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
