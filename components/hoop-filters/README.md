# Hoop Filters

A multi-select tag filter for React: each picked chip drops a small gradient hoop that swings to rest and can be pulled off by drag.

[Live demo](https://maito.dev/components/hoop-filters) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/hoop-filters.json
```

By hand: copy this folder to `components/maito/hoop-filters/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { HoopFilters } from "@/components/maito/hoop-filters/HoopFilters";

<HoopFilters />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `catalog` | Catalog | `HoopFiltersCatalog` | `"events"` | "events", "jobs" | Which sample tag set to show. One of: events, jobs. |
| `clear` | Clear | `number` | `0` | counter, +1 per press | Take every hoop off. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |
| `onChange` | — | `(tags: string[]) => void` | — | — | Called with the active tags after every change. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
