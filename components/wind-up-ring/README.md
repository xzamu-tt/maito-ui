# Wind-Up Ring

A round React button that winds one more hand-drawn loop around a rolling step count each time you press it.

[Live demo](https://maito.dev/components/wind-up-ring) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/wind-up-ring.json
```

By hand: copy this folder to `components/maito/wind-up-ring/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { WindUpRing } from "@/components/maito/wind-up-ring/WindUpRing";

<WindUpRing />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `count` | Steps done | `number` | `2` | 0–5 | How many steps are done, counted from the first. From 0 to 5. |
| `label` | Label | `string` | `"Getting started"` | up to 24 characters | Accessible name of the ring. Up to 24 characters. |
| `onToggle` | — | `(index: number, done: boolean) => void` | — | — | Called for each step the press winds (true) or unwinds (false). |
| `steps` | — | `string[]` | — | — | Step names, one loop each. |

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
