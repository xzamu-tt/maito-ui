# Share Trail

A share node for React that fans its reach count out into the people you shared with, each with a rolling count of their own.

[Live demo](https://maito.dev/components/share-trail) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/share-trail.json
```

By hand: copy this folder to `components/maito/share-trail/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ShareTrail } from "@/components/maito/share-trail/ShareTrail";

<ShareTrail />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `mode` | View | `ShareTrailMode` | `"path"` | "path", "tree" | Path folds everyone after you into one count; tree fans them out. One of: path, tree. |
| `shares` | Extra shares | `number` | `0` | 0–16 | Shares added after you: new people first, then more reach. From 0 to 16. |
| `className` | — | `string` | — | — |  |
| `people` | — | `ShareTrailPeople` | — | — | The four people you shared with; `more` is how many they shared with in turn. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
