# Credit Tag

An image credit pill for React: press it and a small sheet springs out with the author, the license and a copy button.

[Live demo](https://maito.dev/components/credit-tag) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/credit-tag.json
```

By hand: copy this folder to `components/maito/credit-tag/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { CreditTag } from "@/components/maito/credit-tag/CreditTag";

<CreditTag />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `variant` | Variant | `CreditTagVariant` | `"name"` | "name", "icon" | Pill with the name, or icon only. One of: name, icon. |
| `author` | Author | `string` | `"Lucia Ramos"` | up to 24 characters | Who made the image. Up to 24 characters. |
| `license` | License | `string` | `"CC BY 4.0"` | up to 16 characters | License shown in the sheet. Up to 16 characters. |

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
