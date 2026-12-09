# Endpaper Balance

A private balance button for React where each digit hides under its own cover, for banking, wallets and payroll.

[Live demo](https://maito.dev/components/endpaper-balance) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/endpaper-balance.json
```

By hand: copy this folder to `components/maito/endpaper-balance/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { EndpaperBalance } from "@/components/maito/endpaper-balance/EndpaperBalance";

<EndpaperBalance />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `value` | Value | `number` | `48210.75` | 3710.75–92710.75 | The amount shown; digits roll when it changes. From 3710.75 to 92710.75. |
| `defaultHidden` | Start hidden | `boolean` | `true` | true / false | Cover the digits when it first appears. True or false. |
| `ariaLabel` | — | `string` | `"Hide balance"` | — |  |
| `className` | — | `string` | — | — |  |
| `locale` | — | `string` | `"en-US"` | — |  |
| `onHiddenChange` | — | `(hidden: boolean) => void` | — | — |  |
| `style` | — | `CSSProperties` | — | — |  |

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
