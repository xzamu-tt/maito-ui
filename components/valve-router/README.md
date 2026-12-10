# Valve Router

Three filter valves on a pipe for React: turning a valve swings its handle, drops a branch and rolls its count.

[Live demo](https://maito.dev/components/valve-router) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/valve-router.json
```

By hand: copy this folder to `components/maito/valve-router/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ValveRouter } from "@/components/maito/valve-router/ValveRouter";

<ValveRouter />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `"compact" \| "full"` | `"full"` | "full", "compact" | Labelled valves or a compact strip. One of: full, compact. |
| `results` | Results | `number` | `42` | 6–96 | How many results the valves share. From 6 to 96. |
| `pending` | Pending | `boolean` | `true` | true / false | First valve: take pending results. True or false. |
| `month` | This month | `boolean` | `true` | true / false | Second valve: take this month's results. True or false. |
| `big` | Over $500 | `boolean` | `false` | true / false | Third valve: take results over $500. True or false. |
| `valves` | — | `string[]` | — | — | Names of the three filters, in order. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
