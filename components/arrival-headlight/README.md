# Arrival Headlight

An arrival progress bar for React where a light travels a thin rail as the minutes roll down, then leaps to the end and turns aurora.

[Live demo](https://maito.dev/components/arrival-headlight) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/arrival-headlight.json
```

By hand: copy this folder to `components/maito/arrival-headlight/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ArrivalHeadlight } from "@/components/maito/arrival-headlight/ArrivalHeadlight";

<ArrivalHeadlight />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `remaining` | Left | `number` | `8` | 0–30 | Minutes left. 0 means arrived. From 0 to 30. |
| `elapsed` | Elapsed | `number` | `4` | 0–30 | Minutes already travelled. From 0 to 30. |
| `unit` | Unit | `string` | `"min"` | up to 6 characters | Small text after the number. Up to 6 characters. |
| `arrivedLabel` | Arrived | `string` | `"Here"` | up to 10 characters | Word shown on arrival. Up to 10 characters. |
| `ariaLabel` | — | `string` | `"Arrival progress"` | — |  |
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
