# Slat Reveal

A privacy cover for React that hides a balance behind vertical slats, which swing open from the middle outward on press.

[Live demo](https://maito.dev/components/slat-reveal) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/slat-reveal.json
```

By hand: copy this folder to `components/maito/slat-reveal/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { SlatReveal } from "@/components/maito/slat-reveal/SlatReveal";

<SlatReveal />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `slats` | Slats | `number` | `5` | 5–9 | How many slats cover the balance, from five to nine. From 5 to 9. |
| `cover` | Cover again | `number` | `0` | counter, +1 per press | Closes the slats if the balance is showing. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |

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
