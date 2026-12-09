# Graphite Date Sheet

A month date picker for React whose aurora asterisk marker winds back, springs to the chosen day and spins as it lands.

[Live demo](https://maito.dev/components/graphite-date-sheet) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/graphite-date-sheet.json
```

By hand: copy this folder to `components/maito/graphite-date-sheet/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { GraphiteDateSheet } from "@/components/maito/graphite-date-sheet/GraphiteDateSheet";

<GraphiteDateSheet />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `prev` | Previous | `number` | `0` | counter, +1 per press | Shows the previous month. A counter. Each increase runs the action once. |
| `next` | Next | `number` | `0` | counter, +1 per press | Shows the next month. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |
| `onSelect` | — | `(date: Date) => void` | — | — |  |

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
