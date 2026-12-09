# Jargon Tip

A term pill for React that opens a plain-language explainer tip with a spring drop and an aurora ring.

[Live demo](https://maito.dev/components/jargon-tip) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/jargon-tip.json
```

By hand: copy this folder to `components/maito/jargon-tip/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { JargonTip } from "@/components/maito/jargon-tip/JargonTip";

<JargonTip />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `variant` | Variant | `JargonTipVariant` | `"full"` | "full", "compact" | Full tip with an example, or compact. One of: full, compact. |
| `className` | — | `string` | — | — |  |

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
