# Typed Headline

A headline for React that types itself letter by letter, underlines one highlighted word when it lands, and types the next phrase when pressed.

[Live demo](https://maito.dev/components/ribbon-typed-headline) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/ribbon-typed-headline.json
```

By hand: copy this folder to `components/maito/ribbon-typed-headline/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { RibbonTypedHeadline } from "@/components/maito/ribbon-typed-headline/RibbonTypedHeadline";

<RibbonTypedHeadline />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `phrase` | Phrase | `number` | `0` | 0–2 | Phrase shown, starting at 0. From 0 to 2. |
| `speed` | Speed | `number` | `70` | 30–140 | Milliseconds per typed letter. From 30 to 140. |
| `replay` | Replay | `number` | `0` | counter, +1 per press | Type the current phrase again. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |
| `onPhraseChange` | — | `(index: number) => void` | — | — |  |
| `phrases` | — | `HeadlineSegment[][]` | — | — | Phrases to type, each a list of runs. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
