# Title Bar Field

A text field for React whose label rises into a title bar when the field is focused.

[Live demo](https://maito.dev/components/title-bar-field) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/title-bar-field.json
```

By hand: copy this folder to `components/maito/title-bar-field/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { TitleBarField } from "@/components/maito/title-bar-field/TitleBarField";

<TitleBarField />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `TitleBarFieldSize` | `"md"` | "md", "lg" | Field height. One of: md, lg. |
| `width` | Width | `TitleBarFieldWidth` | `"md"` | "sm", "md", "full" | Small, medium or full width. One of: sm, md, full. |
| `label` | Label | `string` | `"Mix name"` | up to 24 characters | Name of the field. Up to 24 characters. |
| `autoComplete` | — | `string` | `"off"` | — |  |
| `className` | — | `string` | — | — |  |
| `defaultValue` | — | `string` | `""` | — |  |
| `id` | — | `string` | — | — |  |
| `name` | — | `string` | — | — |  |
| `onChange` | — | `(value: string) => void` | — | — |  |
| `style` | — | `CSSProperties` | — | — |  |
| `type` | — | `"text" \| "email" \| "search" \| "tel" \| "url"` | `"text"` | — |  |
| `value` | — | `string` | — | — |  |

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
