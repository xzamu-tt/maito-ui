# Ripeness Dial

A plan expiry dial for React: a ring with one tick per day around a rolling count of the days left.

[Live demo](https://maito.dev/components/ripeness-dial) · Slide interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/ripeness-dial.json
```

By hand: copy this folder to `components/maito/ripeness-dial/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { RipenessDial } from "@/components/maito/ripeness-dial/RipenessDial";

<RipenessDial />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `left` | Days left | `number` | `3` | 0–30 | Days before the plan expires. From 0 to 30. |
| `total` | Plan length | `number` | `14` | 7–30 | Days in the full plan; the ring has one tick per day. From 7 to 30. |
| `renew` | Renew | `number` | `0` | counter, +1 per press | Reset the plan to its full length. A counter. Each increase runs the action once. |
| `className` | — | `string` | `""` | — |  |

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
