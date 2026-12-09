# Blink Copy Field

A read-only copy field for React with an eye for a button: it turns to look at you, blinks when it copies and opens on a check.

[Live demo](https://maito.dev/components/blink-copy-field) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/blink-copy-field.json
```

By hand: copy this folder to `components/maito/blink-copy-field/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { BlinkCopyField } from "@/components/maito/blink-copy-field/BlinkCopyField";

<BlinkCopyField />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `resetAfter` | Copied time | `number` | `1600` | 600–4000 ms | How long the copied state stays, in milliseconds. From 600 ms to 4000 ms. |
| `className` | — | `string` | — | — |  |
| `copiedMessage` | — | `string` | `"Copied to clipboard"` | — |  |
| `copy` | — | `(text: string) => Promise<void>` | — | — | Custom copy routine; reject to show the blocked state. Defaults to the clipboard. |
| `copyLabel` | — | `string` | `"Copy link"` | — | Accessible name of the eye button. |
| `style` | — | `CSSProperties` | — | — |  |
| `value` | — | `string` | `"https://app.example.com/join/inv-4471"` | — | Text to copy. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
