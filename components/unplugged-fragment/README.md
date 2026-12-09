# Unplugged Fragment

A sentence fragment for React that sits unplugged as a blurred pill and plugs back into the text when pressed.

[Live demo](https://maito.dev/components/unplugged-fragment) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/unplugged-fragment.json
```

By hand: copy this folder to `components/maito/unplugged-fragment/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { UnpluggedFragment } from "@/components/maito/unplugged-fragment/UnpluggedFragment";

<UnpluggedFragment />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `source` | Source | `"email" \| "web"` | `"email"` | "email", "web" | Where the flagged text comes from. One of: email, web. |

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
