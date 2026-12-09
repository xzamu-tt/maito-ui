# Living Digits

A rolling number for React: when the value changes, each changed digit winds back, rolls to its new figure on a spring and settles, from the ones leftward.

[Live demo](https://maito.dev/components/living-digits) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/living-digits.json
```

By hand: copy this folder to `components/maito/living-digits/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { LivingDigits } from "@/components/maito/living-digits/LivingDigits";

<LivingDigits />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `variant` | Size | `"card" \| "hero" \| "compact"` | `"card"` | "compact", "card", "hero" | Size of the digits. One of: compact, card, hero. |
| `value` | Value | `number` | `1284` | 0–2000 | The number shown; changes roll digit by digit. From 0 to 2000. |
| `className` | — | `string` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
