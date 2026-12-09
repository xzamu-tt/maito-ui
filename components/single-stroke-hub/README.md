# Single-Stroke Hub

A hub-and-spoke picker for React drawn as one line: pick a node and an aurora stroke runs along its looping petal while its rate rolls in.

[Live demo](https://maito.dev/components/single-stroke-hub) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/single-stroke-hub.json
```

By hand: copy this folder to `components/maito/single-stroke-hub/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { SingleStrokeHub } from "@/components/maito/single-stroke-hub/SingleStrokeHub";

<SingleStrokeHub />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `shape` | Shape | `"square" \| "wide"` | `"square"` | "square", "wide" | Square 1:1 canvas or a wide 4:3 canvas. One of: square, wide. |
| `unit` | Unit | `string` | `"req/min"` | up to 10 characters | Text after the rate. Up to 10 characters. |
| `links` | — | `HubLink[]` | — | — |  |
| `onSelect` | — | `(id: string \| null) => void` | — | — |  |
| `tiers` | — | `number[]` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
