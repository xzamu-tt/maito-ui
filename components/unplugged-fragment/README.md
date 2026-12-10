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
| `text` | — | `UnpluggedText` | — | — | The sentence around the fragment; overrides the source text. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
