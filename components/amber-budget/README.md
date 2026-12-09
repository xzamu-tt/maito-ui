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
