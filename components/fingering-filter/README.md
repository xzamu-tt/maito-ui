# Fingering Filter

A filter chip group for React: each pressed key fills with an aurora and the result count rolls to its new value.

[Live demo](https://maito.dev/components/fingering-filter) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/fingering-filter.json
```

By hand: copy this folder to `components/maito/fingering-filter/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { FingeringFilter } from "@/components/maito/fingering-filter/FingeringFilter";

<FingeringFilter />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `release` | Release | `number` | `0` | counter, +1 per press | Release every key. A counter. Each increase runs the action once. |
| `pressAll` | Press all | `number` | `0` | counter, +1 per press | Press every key. A counter. Each increase runs the action once. |
| `unit` | Unit | `string` | `"Products"` | up to 12 characters | One word beside the count. Up to 12 characters. |
| `className` | — | `string` | — | — |  |
| `onChange` | — | `(count: number) => void` | — | — | Called with the result count after every change. |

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
