# Serve Select

A single-choice pill group for React where one ball marks the choice and hops in an arc to the option you pick; drag or throw it to choose.

[Live demo](https://maito.dev/components/serve-select) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/serve-select.json
```

By hand: copy this folder to `components/maito/serve-select/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ServeSelect } from "@/components/maito/serve-select/ServeSelect";

<ServeSelect />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `set` | Options | `"size" \| "plan"` | `"plan"` | "plan", "size" | Plans or sizes. One of: plan, size. |
| `selected` | Selected | `number` | `1` | 0–3 | Index of the chosen option, starting at 0. From 0 to 3. |
| `next` | Next | `number` | `0` | counter, +1 per press | Serves the ball to the next option. A counter. Each increase runs the action once. |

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
