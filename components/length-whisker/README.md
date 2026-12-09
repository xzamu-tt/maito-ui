# Length Whisker

A text field for React whose length meter is a thin whisker that fills as you type and curls its tips shut at the minimum and the limit.

[Live demo](https://maito.dev/components/length-whisker) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/length-whisker.json
```

By hand: copy this folder to `components/maito/length-whisker/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { LengthWhisker } from "@/components/maito/length-whisker/LengthWhisker";

<LengthWhisker />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `label` | Label | `string` | `"Bio"` | up to 20 characters | Accessible name and placeholder. Up to 20 characters. |
| `min` | Minimum | `number` | `40` | 0–100 | Fewest characters that read as enough. From 0 to 100. |
| `ideal` | Ideal | `number` | `150` | 50–300 | The best length; the whisker winks here. From 50 to 300. |
| `max` | Limit | `number` | `280` | 100–400 | Most characters allowed. From 100 to 400. |
| `className` | — | `string` | — | — |  |
| `onChange` | — | `(text: string) => void` | — | — | Called with the text on every edit. |
| `value` | — | `string` | `"Product designer by the sea. I make small tools for large teams and"` | — | Starting text. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
