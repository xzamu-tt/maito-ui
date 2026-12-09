# Sticker Undo

An undo control for React shaped as a sticker: peel it off by its corner to undo, click the empty slot to stick it back.

[Live demo](https://maito.dev/components/sticker-undo-sheet) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/sticker-undo-sheet.json
```

By hand: copy this folder to `components/maito/sticker-undo-sheet/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { StickerUndoSheet } from "@/components/maito/sticker-undo-sheet/StickerUndoSheet";

<StickerUndoSheet />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `threshold` | Peel | `number` | `45` | 25–75 | How far, in percent, the sticker must be peeled to undo. From 25 to 75. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
