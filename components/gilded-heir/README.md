# Gilded Heir

A cover picker for React where a purple frame is dragged or sent onto a thumbnail and carries the chosen picture back up.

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
