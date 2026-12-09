# Gang Run Grid

A status grid for React where each run is a soft blob in a huddle, and the huddle makes room around the run you select.

[Live demo](https://maito.dev/components/gang-run-grid) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/gang-run-grid.json
```

By hand: copy this folder to `components/maito/gang-run-grid/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { GangRunGrid } from "@/components/maito/gang-run-grid/GangRunGrid";

<GangRunGrid />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `"large" \| "small" \| "medium"` | `"medium"` | "small", "medium", "large" | Blob size: 28, 34 or 40 px. One of: small, medium, large. |
| `ariaLabel` | — | `string` | `"Runs"` | — |  |
| `className` | — | `string` | — | — |  |
| `onOpen` | — | `(run: GangRun) => void` | — | — |  |
| `runs` | — | `GangRun[]` | — | — |  |
| `style` | — | `CSSProperties` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
