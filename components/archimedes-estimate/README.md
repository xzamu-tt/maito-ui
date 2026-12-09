# Archimedes Estimate

An estimate meter for React that traps a value between two polygons and doubles their sides as the range narrows, like Archimedes boxing in pi.

[Live demo](https://maito.dev/components/archimedes-estimate) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/archimedes-estimate.json
```

By hand: copy this folder to `components/maito/archimedes-estimate/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ArchimedesEstimate } from "@/components/maito/archimedes-estimate/ArchimedesEstimate";

<ArchimedesEstimate />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `low` | Low | `number` | `2` | 0–10 | Lowest value the estimate still allows. From 0 to 10. |
| `high` | High | `number` | `9` | 0–10 | Highest value the estimate still allows. From 0 to 10. |
| `value` | Estimate | `number` | `4` | 0–10 | Best guess, kept between low and high. From 0 to 10. |
| `unit` | Unit | `string` | `"min"` | up to 6 characters | Unit after the number. Up to 6 characters. |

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
