# Tractor Beam Select

A multi-select file grid for React where each chosen icon is pulled along a curve into a counter that rolls up.

[Live demo](https://maito.dev/components/tractor-beam-select) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/tractor-beam-select.json
```

By hand: copy this folder to `components/maito/tractor-beam-select/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { TractorBeamSelect } from "@/components/maito/tractor-beam-select/TractorBeamSelect";

<TractorBeamSelect />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `density` | Density | `"grid" \| "dense"` | `"grid"` | "grid", "dense" | Roomy tiles or a dense grid. One of: grid, dense. |
| `selected` | Selected | `number` | `0` | 0–12 | How many files are selected. From 0 to 12. |
| `className` | — | `string` | — | — |  |
| `files` | — | `TractorFile[]` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
