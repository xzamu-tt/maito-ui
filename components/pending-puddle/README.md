# Pending Puddle

A pending-item pill for React that softens and sags into a puddle as days pass, then springs back fresh when you press it.

[Live demo](https://maito.dev/components/pending-puddle) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/pending-puddle.json
```

By hand: copy this folder to `components/maito/pending-puddle/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { PendingPuddle } from "@/components/maito/pending-puddle/PendingPuddle";

<PendingPuddle />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `density` | Density | `PendingPuddleDensity` | `"cozy"` | "cozy", "compact" | Height of the pill. One of: cozy, compact. |
| `days` | Days later | `number` | `0` | -10–14 | Moves the clock to see the pill soften and melt. From -10 to 14. |
| `title` | Title | `string` | `"Reply to client"` | up to 20 characters | Text of the pending item. Up to 20 characters. |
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
