# Wireframe Lanes

A merge joint for React: drag the knob along the main line and the wire lanes bend into it, then close with a spring.

[Live demo](https://maito.dev/components/wireframe-lanes) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/wireframe-lanes.json
```

By hand: copy this folder to `components/maito/wireframe-lanes/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { WireframeLanes } from "@/components/maito/wireframe-lanes/WireframeLanes";

<WireframeLanes />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `density` | Density | `"compact" \| "regular"` | `"regular"` | "regular", "compact" | Space between lanes. One of: regular, compact. |
| `className` | — | `string` | — | — |  |
| `label` | — | `string` | `"Merge lanes"` | — | Accessible name of the joint. |
| `lanes` | — | `Lane[]` | — | — |  |
| `onMerge` | — | `(result: LaneMergeResult) => void` | — | — |  |
| `style` | — | `CSSProperties` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
