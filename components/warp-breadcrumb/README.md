# Warp Breadcrumb

A breadcrumb for React drawn as nested rings: each ring is a folder level, and moving down warps you through it.

[Live demo](https://maito.dev/components/warp-breadcrumb) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/warp-breadcrumb.json
```

By hand: copy this folder to `components/maito/warp-breadcrumb/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { WarpBreadcrumb } from "@/components/maito/warp-breadcrumb/WarpBreadcrumb";

<WarpBreadcrumb />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `depth` | Level | `number` | `2` | 0–4 | Starting level, following the first folder down. From 0 to 4. |
| `rings` | Rings | `number` | `5` | 3–6 | How many rings the tunnel shows. From 3 to 6. |
| `className` | — | `string` | — | — |  |
| `onNavigate` | — | `(path: string[]) => void` | — | — | Called with the names from the root to the current level. |
| `tree` | — | `WarpTree` | — | — |  |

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
