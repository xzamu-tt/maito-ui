# Heat Share Pill

A copy-link pill for React: one press copies the link and sends a wave through a row of dots.

[Live demo](https://maito.dev/components/heat-share-pill) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/heat-share-pill.json
```

By hand: copy this folder to `components/maito/heat-share-pill/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { HeatSharePill } from "@/components/maito/heat-share-pill/HeatSharePill";

<HeatSharePill />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `HeatSharePillSize` | `"regular"` | "regular", "compact" | Regular or compact pill. One of: regular, compact. |
| `link` | Link | `string` | `"https://floorplan.app/s/x7k"` | up to 80 characters | The link to copy. Up to 80 characters. |
| `className` | — | `string` | — | — |  |
| `onCopy` | — | `(link: string) => void` | — | — |  |
| `style` | — | `CSSProperties` | — | — |  |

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
