# Satin Wrap Button

An async action button for React: an accent ribbon wraps the outline of a white pill while the work runs, then closes and cinches when it is done.

[Live demo](https://maito.dev/components/satin-wrap-button) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/satin-wrap-button.json
```

By hand: copy this folder to `components/maito/satin-wrap-button/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { SatinWrapButton } from "@/components/maito/satin-wrap-button/SatinWrapButton";

<SatinWrapButton />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `SatinWrapButtonSize` | `"default"` | "compact", "default", "large" | Compact, default or large pill. One of: compact, default, large. |
| `label` | Label | `string` | `"Publish"` | up to 20 characters | Text on the button at rest. Up to 20 characters. |
| `action` | — | `(report: (fraction: number) => void) => Promi...` | — | — |  |
| `busyLabel` | — | `string` | `"Publishing…"` | — |  |
| `className` | — | `string` | — | — |  |
| `doneLabel` | — | `string` | `"Published"` | — |  |
| `errorLabel` | — | `string` | `"Retry"` | — |  |
| `resetAfter` | — | `number` | `2500` | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
