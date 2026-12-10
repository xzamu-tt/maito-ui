# Gilded Heir

A cover picker for React where an accent frame is dragged or sent onto a thumbnail and carries the chosen picture back up.

[Live demo](https://maito.dev/components/gilded-heir) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/gilded-heir.json
```

By hand: copy this folder to `components/maito/gilded-heir/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { GildedHeir } from "@/components/maito/gilded-heir/GildedHeir";

<GildedHeir />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `plaque` | Label | `string` | `"Cover"` | up to 12 characters | Word on the frame. Up to 12 characters. |
| `labels` | — | `string[]` | — | — | Names of the five pictures, read by screen readers; the cover comes first. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
