# Listen Tile

A play pill for React with a waveform you can click or drag to seek and a time that rolls.

[Live demo](https://maito.dev/components/listen-tile) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/listen-tile.json
```

By hand: copy this folder to `components/maito/listen-tile/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ListenTile } from "@/components/maito/listen-tile/ListenTile";

<ListenTile />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `step` | Seek step | `number` | `5` | 1–15 | Seconds moved by the arrow keys. From 1 to 15. |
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
