# Glass Word Field

A React password and name field that draws each character as a bead or letter and fills the word with an aurora gradient as it gets stronger.

[Live demo](https://maito.dev/components/glass-word-field) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/glass-word-field.json
```

By hand: copy this folder to `components/maito/glass-word-field/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { GlassWordField } from "@/components/maito/glass-word-field/GlassWordField";

<GlassWordField />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `mode` | Mode | `"password" \| "text"` | `"password"` | "password", "text" | Password beads or visible letters. One of: password, text. |
| `value` | Value | `string` | `""` | up to 24 characters | What the field starts with. Up to 24 characters. |
| `onChange` | — | `(value: string, level: GlassWordLevel) => void` | — | — | Called on every change with the value and its strength from 0 to 4. |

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
