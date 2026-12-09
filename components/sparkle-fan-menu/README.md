# Fan Menu

A round add button for React whose tools spring out along an arc, a half circle above it or a quarter circle from a corner.

[Live demo](https://maito.dev/components/sparkle-fan-menu) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/sparkle-fan-menu.json
```

By hand: copy this folder to `components/maito/sparkle-fan-menu/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { SparkleFanMenu } from "@/components/maito/sparkle-fan-menu/SparkleFanMenu";

<SparkleFanMenu />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `layout` | Layout | `FanLayout` | `"arc"` | "arc", "corner" | Half circle above, or a quarter circle for a corner button. One of: arc, corner. |
| `count` | Tools | `number` | `4` | 3–6 | How many tools fan out, from three to six. From 3 to 6. |
| `size` | Size | `FanSize` | `"regular"` | "regular", "compact" | Regular 56px button or compact 40px button. One of: regular, compact. |
| `ariaLabel` | — | `string` | `"Add"` | — |  |
| `className` | — | `string` | — | — |  |
| `onSelect` | — | `(id: string) => void` | — | — |  |
| `tools` | — | `FanTool[]` | — | — | 3 to 6 tools work best. Defaults to the first `count` built-in tools. |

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
