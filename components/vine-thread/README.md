# Vine Thread

A vine of leaves for React that works as a radio picker: choose a leaf and a gradient trace climbs the stem to light it.

[Live demo](https://maito.dev/components/vine-thread) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/vine-thread.json
```

By hand: copy this folder to `components/maito/vine-thread/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { VineThread } from "@/components/maito/vine-thread/VineThread";

<VineThread />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `leaves` | Leaves | `number` | `5` | 2–7 | How many leaves grow on the stem. From 2 to 7. |
| `value` | Selected | `number` | `3` | 1–7 | The selected leaf, counted from the root. From 1 to 7. |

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
