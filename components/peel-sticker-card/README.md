# Peel Sticker Card

A single sticker for React that peels from its corner with a real fold: drag the corner or press it to peel it off, press again to stick it back.

[Live demo](https://maito.dev/components/peel-sticker-card) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/peel-sticker-card.json
```

By hand: copy this folder to `components/maito/peel-sticker-card/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { PeelStickerCard } from "@/components/maito/peel-sticker-card/PeelStickerCard";

<PeelStickerCard />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `label` | Label | `string` | `"Peel"` | up to 14 characters | Text printed on the sticker. Up to 14 characters. |
| `curl` | Curl | `number` | `11` | 0–30 | How far the resting corner curls up. From 0 to 30. |
| `className` | — | `string` | `""` | — |  |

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
