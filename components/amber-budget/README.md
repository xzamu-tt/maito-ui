# Amber Budget

A priority list for React with a budget of two lights: light a third row and the oldest light flies over to it.

[Live demo](https://maito.dev/components/amber-budget) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/amber-budget.json
```

By hand: copy this folder to `components/maito/amber-budget/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { AmberBudget } from "@/components/maito/amber-budget/AmberBudget";

<AmberBudget />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `items` | — | `string[]` | — | — | Row titles, top to bottom. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
