# Neon Turn Sign

A turn counter for React: one white tile with a large number whose digits roll to the next turn when you press it.

[Live demo](https://maito.dev/components/neon-turn-sign) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/neon-turn-sign.json
```

By hand: copy this folder to `components/maito/neon-turn-sign/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { NeonTurnSign } from "@/components/maito/neon-turn-sign/NeonTurnSign";

<NeonTurnSign />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `turn` | Turn | `number` | `6` | 1–99 | Turn shown on the sign. From 1 to 99. |
| `label` | Label | `string` | `"Turn"` | up to 16 characters | Label above the number. Up to 16 characters. |
| `className` | — | `string` | — | — |  |
| `maxTurn` | — | `number` | `99` | — | Highest turn number. |
| `minTurn` | — | `number` | `1` | — | Lowest turn number. |
| `onTurnChange` | — | `(turn: number) => void` | — | — | Called when a press or a key changes the turn. |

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
