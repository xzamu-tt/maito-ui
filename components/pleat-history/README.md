# Pleat History

A version dial for React: slide or twist a ring of pleats to pick a saved version, with the chosen pleat lit in an accent gradient.

[Live demo](https://maito.dev/components/pleat-history) · Slide interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/pleat-history.json
```

By hand: copy this folder to `components/maito/pleat-history/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { PleatHistory } from "@/components/maito/pleat-history/PleatHistory";

<PleatHistory />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `count` | Versions | `number` | `28` | 6–48 | Number of saved versions on the ring. From 6 to 48. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
