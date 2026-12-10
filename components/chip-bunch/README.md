# Chip Bunch

A filter pill for React whose chips fold into a fanned bunch under it and spring open into a list.

[Live demo](https://maito.dev/components/chip-bunch) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/chip-bunch.json
```

By hand: copy this folder to `components/maito/chip-bunch/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ChipBunch } from "@/components/maito/chip-bunch/ChipBunch";

<ChipBunch />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `layout` | Layout | `ChipBunchLayout` | `"open"` | "open", "bunch" | Chips open as a list, or folded into a bunch. One of: open, bunch. |
| `count` | Chips | `number` | `4` | 0–5 | Number of chips in the bunch, from none to five. From 0 to 5. |
| `className` | — | `string` | — | — |  |
| `labels` | — | `string[]` | — | — | Chip labels, up to 5. |
| `name` | — | `string` | `"Brand"` | — | Name on the pill. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
