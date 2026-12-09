# Canopy Focus Text

A React headline that comes into focus piece by piece: each word springs up out of a blur, lit by a purple aurora that drains to ink.

[Live demo](https://maito.dev/components/canopy-focus-text) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/canopy-focus-text.json
```

By hand: copy this folder to `components/maito/canopy-focus-text/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { CanopyFocusText } from "@/components/maito/canopy-focus-text/CanopyFocusText";

<CanopyFocusText />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `text` | Text | `string` | `"Light finds the forest floor"` | up to 200 characters | The text to bring into focus. Up to 200 characters. |
| `split` | Split | `"word" \| "letter"` | `"word"` | "word", "letter" | Which piece comes into focus at a time. One of: word, letter. |
| `replayable` | Replay | `boolean` | `true` | true / false | Press the text to play it again. True or false. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
