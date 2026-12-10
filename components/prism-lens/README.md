# Prism Total

A total for React that splits into a fan of rays when pressed, one ray per part and as long as its share.

[Live demo](https://maito.dev/components/prism-lens) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/prism-lens.json
```

By hand: copy this folder to `components/maito/prism-lens/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { PrismLens } from "@/components/maito/prism-lens/PrismLens";

<PrismLens />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `open` | Open | `boolean` | `true` | true / false | Split the total into its parts. True or false. |
| `parts` | — | `PrismPart[]` | — | — | The rays, one per part of the total. |
| `total` | — | `PrismTotal` | — | — | The figure in the pill. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
