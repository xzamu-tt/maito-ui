# Tube Rewind

A rewind slider for React where each checkpoint is a tube: drag the playhead back and the later tubes shrink and go dark.

[Live demo](https://maito.dev/components/tube-rewind) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/tube-rewind.json
```

By hand: copy this folder to `components/maito/tube-rewind/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { TubeRewind } from "@/components/maito/tube-rewind/TubeRewind";

<TubeRewind />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `className` | — | `string` | — | — |  |
| `onRestore` | — | `(step: number) => void` | — | — | Called with the step kept (1-based) when the playhead is released on a new step. |
| `steps` | — | `RewindStep[]` | — | — | Checkpoints, oldest first. A new array resets the playhead to the end. |
| `style` | — | `CSSProperties` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
