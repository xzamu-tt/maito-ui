# Etymology Versions

A version slider for React that re-sets a name letter by letter: shared letters slide, new ones rise, old ones drop.

[Live demo](https://maito.dev/components/etymology-versions) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/etymology-versions.json
```

By hand: copy this folder to `components/maito/etymology-versions/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { EtymologyVersions } from "@/components/maito/etymology-versions/EtymologyVersions";

<EtymologyVersions />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `history` | History | `"document" \| "brand"` | `"document"` | "document", "brand" | Which simulated history to show. One of: document, brand. |
| `older` | Older | `number` | `0` | counter, +1 per press | Steps to an older version. A counter. Each increase runs the action once. |
| `newer` | Newer | `number` | `0` | counter, +1 per press | Steps to a newer version. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |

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
