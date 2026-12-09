# Paper Overlap Filter

Draggable filter discs for React: slide one over another and the overlap fills with an aurora gradient and a rolling count of matches.

[Live demo](https://maito.dev/components/paper-overlap-filter) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/paper-overlap-filter.json
```

By hand: copy this folder to `components/maito/paper-overlap-filter/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { PaperOverlapFilter } from "@/components/maito/paper-overlap-filter/PaperOverlapFilter";

<PaperOverlapFilter />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `filters` | Filters | `"2" \| "3"` | `"3"` | "2", "3" | How many discs are on the stage. One of: 2, 3. |
| `level` | Threshold | `number` | `2` | 1–3 | Size of every disc, from strict to loose. From 1 to 3. |
| `showCounts` | Counts | `boolean` | `true` | true / false | Show the count on each overlap. True or false. |
| `ariaLabel` | — | `string` | `"Overlap filter"` | — |  |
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
