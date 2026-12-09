# Melt Merge

Two liquid blobs for React: drag one into the other and they melt into a single aurora blob; press it to split them again.

[Live demo](https://maito.dev/components/melt-merge) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/melt-merge.json
```

By hand: copy this folder to `components/maito/melt-merge/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { MeltMerge } from "@/components/maito/melt-merge/MeltMerge";

<MeltMerge />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `join` | Melt | `number` | `0` | counter, +1 per press | Melt the two blobs into one. A counter. Each increase runs the action once. |
| `split` | Split | `number` | `0` | counter, +1 per press | Split the merged blob in two. A counter. Each increase runs the action once. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
