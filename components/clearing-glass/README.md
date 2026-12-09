# Clearing Glass

A progress pane for React: a sheet of fogged glass that clears from the bottom up as the work runs, then confirms with a check.

[Live demo](https://maito.dev/components/clearing-glass) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/clearing-glass.json
```

By hand: copy this folder to `components/maito/clearing-glass/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ClearingGlass } from "@/components/maito/clearing-glass/ClearingGlass";

<ClearingGlass />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `speed` | Speed | `number` | `1` | 0.5–3 | How fast the work runs. From 0.5 to 3. |
| `label` | Label | `string` | `"Deploy"` | up to 20 characters | Name on the pane. Up to 20 characters. |
| `replay` | Replay | `number` | `0` | counter, +1 per press | Run the work again from the start. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |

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
