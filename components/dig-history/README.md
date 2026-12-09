# Dig History

A version history list for React: drag the knob down the rail to preview an older version and let go to restore it to the top.

[Live demo](https://maito.dev/components/dig-history) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/dig-history.json
```

By hand: copy this folder to `components/maito/dig-history/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { DigHistory } from "@/components/maito/dig-history/DigHistory";

<DigHistory />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `layers` | Versions | `number` | `5` | 3–7 | Saved versions under the current one. From 3 to 7. |
| `dig` | Dig | `number` | `0` | counter, +1 per press | Step one version deeper. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |
| `onRestore` | — | `(depth: number) => void` | — | — | Called with the restored version's position (1 = just under the current one). |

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
