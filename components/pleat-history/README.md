# Pleat History

A version dial for React: a ring of pleats you twist to pick a saved version, with the chosen pleat lit in an aurora gradient.

[Live demo](https://maito.dev/components/pleat-history) · Drag interaction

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
