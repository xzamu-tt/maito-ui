# Halftone Ledger

A step slider for React whose halftone dots swell toward solid ink as steps get done.

[Live demo](https://maito.dev/components/halftone-ledger) · Slide interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/halftone-ledger.json
```

By hand: copy this folder to `components/maito/halftone-ledger/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { HalftoneLedger } from "@/components/maito/halftone-ledger/HalftoneLedger";

<HalftoneLedger />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `title` | Label | `string` | `"Setup"` | up to 20 characters | Text printed on the bar. Up to 20 characters. |
| `steps` | Steps | `number` | `5` | 1–9 | How many steps the bar has. From 1 to 9. |
| `done` | Done | `number` | `2` | 0–9 | Steps already done. From 0 to 9. |
| `advance` | Next step | `number` | `0` | counter, +1 per press | Complete the next step; a full bar empties. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |
| `onChange` | — | `(done: number) => void` | — | — | Called with the new count. |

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
