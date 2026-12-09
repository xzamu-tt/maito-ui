# Bloom Stack

A notification stack for React that fans open on hover, springs each new notice onto the top and dismisses a notice on press.

[Live demo](https://maito.dev/components/bell-bloom) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/bell-bloom.json
```

By hand: copy this folder to `components/maito/bell-bloom/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { BellBloom } from "@/components/maito/bell-bloom/BellBloom";

<BellBloom />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `kind` | Next | `BellBloomKind` | `"info"` | "info", "urgent" | Kind of the next notice. One of: info, urgent. |
| `send` | Send | `number` | `0` | counter, +1 per press | Send one notice. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
