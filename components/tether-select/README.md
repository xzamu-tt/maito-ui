# Tether Select

A multi-select for React where every selected item is tied by a thread to one knot that counts the selection.

[Live demo](https://maito.dev/components/tether-select) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/tether-select.json
```

By hand: copy this folder to `components/maito/tether-select/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { TetherSelect } from "@/components/maito/tether-select/TetherSelect";

<TetherSelect />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `selected` | Selected | `number` | `3` | 0–8 | How many items are selected. From 0 to 8. |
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
