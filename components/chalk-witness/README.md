# Chalk Witness

A text surface for React with version history you rub up: drag over the words and the earlier version shows through, rub longer to go further back.

[Live demo](https://maito.dev/components/chalk-witness) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/chalk-witness.json
```

By hand: copy this folder to `components/maito/chalk-witness/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ChalkWitness } from "@/components/maito/chalk-witness/ChalkWitness";

<ChalkWitness />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `depth` | History | `number` | `4` | 2–6 | How many earlier versions a rub can reach. From 2 to 6. |
| `eraser` | Lens | `number` | `56` | 32–96 | Size of the rubbing lens in pixels. From 32 to 96. |
| `className` | — | `string` | — | — |  |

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
