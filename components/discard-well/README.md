# Discard Well

A round discard well for React: drag a file pill into it and the mouth opens, swallows the pill, flashes an aurora ring and rolls its count.

[Live demo](https://maito.dev/components/discard-well) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/discard-well.json
```

By hand: copy this folder to `components/maito/discard-well/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { DiscardWell } from "@/components/maito/discard-well/DiscardWell";

<DiscardWell />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `variant` | Size | `DiscardWellVariant` | `"well"` | "well", "inline" | A large well or a small inline one. One of: well, inline. |
| `restore` | Restore | `number` | `0` | counter, +1 per press | Bring every file back to the list. A counter. Each increase runs the action once. |
| `ariaLabel` | — | `string` | `"Discard well"` | — |  |
| `className` | — | `string` | — | — |  |
| `files` | — | `WellFile[]` | — | — |  |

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
