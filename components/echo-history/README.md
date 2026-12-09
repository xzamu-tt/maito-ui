# Echo History

A version history as concentric rings: press the centre to save a version, press an older ring to roll back.

[Live demo](https://maito.dev/components/echo-history) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/echo-history.json
```

By hand: copy this folder to `components/maito/echo-history/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { EchoHistory } from "@/components/maito/echo-history/EchoHistory";

<EchoHistory />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `variant` | Size | `"compact" \| "full"` | `"full"` | "full", "compact" | Full rings or a compact stack with thinner rings. One of: full, compact. |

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
