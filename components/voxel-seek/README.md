# Voxel Seek

A search button for React whose cube magnifier takes itself apart and rebuilds as the brackets of the field.

[Live demo](https://maito.dev/components/voxel-seek) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/voxel-seek.json
```

By hand: copy this folder to `components/maito/voxel-seek/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { VoxelSeek } from "@/components/maito/voxel-seek/VoxelSeek";

<VoxelSeek />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `"compact" \| "default"` | `"default"` | "default", "compact" | 48 px field or a 40 px compact one. One of: default, compact. |
| `query` | Query | `string` | `""` | up to 40 characters | Opens the field with this text typed in. Up to 40 characters. |
| `placeholder` | Placeholder | `string` | `"Search"` | up to 40 characters | Text shown in the empty field. Up to 40 characters. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
