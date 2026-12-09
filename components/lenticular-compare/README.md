# Lenticular Compare

A before and after compare for React cut into pleats that turn like a lenticular print as the pointer sweeps past.

[Live demo](https://maito.dev/components/lenticular-compare) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/lenticular-compare.json
```

By hand: copy this folder to `components/maito/lenticular-compare/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { LenticularCompare } from "@/components/maito/lenticular-compare/LenticularCompare";

<LenticularCompare />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `side` | Rest | `"after" \| "before"` | `"before"` | "before", "after" | Which side the pleats rest on. One of: before, after. |
| `pleat` | Pleat | `"wide" \| "medium" \| "fine"` | `"medium"` | "fine", "medium", "wide" | Width of each pleat. One of: fine, medium, wide. |
| `beforeLabel` | Before | `string` | `"Before"` | up to 12 characters | Label of the before face. Up to 12 characters. |
| `afterLabel` | After | `string` | `"After"` | up to 12 characters | Label of the after face. Up to 12 characters. |
| `afterSrc` | — | `string` | `""` | — | Image URL for the after face; the label on the aurora when empty. |
| `beforeSrc` | — | `string` | `""` | — | Image URL for the before face; the label on white when empty. |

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
