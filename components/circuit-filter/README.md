# Circuit Filter

Filter chips for React that sit on a thin wire: lift a chip off to switch it off, and an accent pulse runs the wire to a count that rolls to the new total.

[Live demo](https://maito.dev/components/circuit-filter) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/circuit-filter.json
```

By hand: copy this folder to `components/maito/circuit-filter/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { CircuitFilter } from "@/components/maito/circuit-filter/CircuitFilter";

<CircuitFilter />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `"compact" \| "default"` | `"default"` | "default", "compact" | Full chips, or smaller chips for a table header. One of: default, compact. |
| `defaultValue` | — | `Condition[]` | — | — |  |
| `items` | — | `Record<string, string>[]` | — | — |  |
| `label` | — | `string` | `"Filter"` | — |  |
| `onChange` | — | `(next: Condition[]) => void` | — | — |  |
| `value` | — | `Condition[]` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
