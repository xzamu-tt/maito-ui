# Thought Hand

A pill for React that deals reasoning steps as a fan of cards and gathers them back on the next press.

[Live demo](https://maito.dev/components/thought-hand) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/thought-hand.json
```

By hand: copy this folder to `components/maito/thought-hand/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ThoughtHand } from "@/components/maito/thought-hand/ThoughtHand";

<ThoughtHand />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `defaultOpen` | Open fan | `boolean` | `false` | true / false | Starts with the cards fanned out. True or false. |
| `ariaLabel` | — | `string` | `"Reasoning"` | — |  |
| `className` | — | `string` | — | — |  |
| `onOpenChange` | — | `(open: boolean) => void` | — | — |  |
| `open` | — | `boolean` | — | — | Controlled fan state. |
| `steps` | — | `ThoughtStep[]` | — | — |  |
| `style` | — | `CSSProperties` | — | — |  |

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
