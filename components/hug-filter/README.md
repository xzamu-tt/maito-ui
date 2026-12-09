# Hug Filter

A row of filter chips for React where picked chips slide together and hug, with a gradient lens marking each overlap.

[Live demo](https://maito.dev/components/hug-filter) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/hug-filter.json
```

By hand: copy this folder to `components/maito/hug-filter/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { HugFilter } from "@/components/maito/hug-filter/HugFilter";

<HugFilter />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `mode` | Join | `"and" \| "or"` | `"and"` | "and", "or" | How picked filters combine. One of: and, or. |
| `shuffle` | Shuffle | `number` | `0` | counter, +1 per press | Picks random filters. A counter. Each increase runs the action once. |
| `clear` | Clear | `number` | `0` | counter, +1 per press | Releases every filter. A counter. Each increase runs the action once. |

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
