# Ghost Add Row

A dashed ghost row for React that opens into an input and drops each saved task into the list above it.

[Live demo](https://maito.dev/components/ghost-add-row) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/ghost-add-row.json
```

By hand: copy this folder to `components/maito/ghost-add-row/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { GhostAddRow } from "@/components/maito/ghost-add-row/GhostAddRow";

<GhostAddRow />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `count` | Tasks | `number` | `2` | 0–5 | Number of example tasks. Changing it adds or removes one at the end. From 0 to 5. |
| `className` | — | `string` | `""` | — |  |
| `tasks` | — | `string[]` | — | — | Task texts used for the rows, in order. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
