# Vein Map

A task dependency tree for React where completing a task runs an accent vein from its parent to it and wakes the tasks it unlocks.

[Live demo](https://maito.dev/components/vein-map) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/vein-map.json
```

By hand: copy this folder to `components/maito/vein-map/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { VeinMap } from "@/components/maito/vein-map/VeinMap";

<VeinMap />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `layout` | Layout | `"branch" \| "radial"` | `"branch"` | "branch", "radial" | Branch to the right or a radial burst. One of: branch, radial. |
| `done` | Done | `number` | `7` | 0–12 | Tasks already finished, in dependency order. From 0 to 12. |
| `tasks` | — | `VeinTask[]` | — | — | Tasks of the tree; p is the parent id, null for a top-level task. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
