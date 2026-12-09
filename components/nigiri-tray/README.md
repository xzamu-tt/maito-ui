# Nigiri Tray

A segmented capacity meter for React: a row of pill slots you tap or drag across to fill, with a count that rolls.

[Live demo](https://maito.dev/components/nigiri-tray) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/nigiri-tray.json
```

By hand: copy this folder to `components/maito/nigiri-tray/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { NigiriTray } from "@/components/maito/nigiri-tray/NigiriTray";

<NigiriTray />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `value` | Taken | `number` | `3` | 0–8 | How many seats are taken. From 0 to 8. |
| `capacity` | Capacity | `number` | `5` | 1–8 | Total seats in the row. From 1 to 8. |
| `ariaLabel` | Accessible name | `string` | `"Seats taken"` | up to 24 characters | Name read by screen readers. Up to 24 characters. |
| `className` | — | `string` | — | — |  |
| `onValueChange` | — | `(value: number) => void` | — | — |  |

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
