# Brow Verdict

A rating slider for React shaped as a face: drag it up or down and the brows, eyes and mouth follow the score while the number rolls.

[Live demo](https://maito.dev/components/brow-verdict) · Slide interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/brow-verdict.json
```

By hand: copy this folder to `components/maito/brow-verdict/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { BrowVerdict } from "@/components/maito/brow-verdict/BrowVerdict";

<BrowVerdict />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `value` | Rating | `number` | `62` | 0–100 | Score from 0 to 100. From 0 to 100. |
| `label` | Label | `string` | `"Rate this answer"` | up to 40 characters | Accessible name of the slider. Up to 40 characters. |
| `onChange` | — | `(value: number) => void` | — | — | Called with the new rating when the user changes it. |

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
