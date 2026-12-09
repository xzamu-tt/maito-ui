# Coloring Progress

A segmented form progress row for React: one pill per section that fills field by field and turns aurora when the section is complete.

[Live demo](https://maito.dev/components/coloring-progress) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/coloring-progress.json
```

By hand: copy this folder to `components/maito/coloring-progress/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ColoringProgress } from "@/components/maito/coloring-progress/ColoringProgress";

<ColoringProgress />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `sections` | Sections | `number` | `4` | 3–5 | Number of form sections, one segment each. From 3 to 5. |
| `filled` | Filled | `number` | `40` | 0–100 % | Share of fields already filled. From 0% to 100%. |
| `next` | Fill next | `number` | `0` | counter, +1 per press | Fill the next open field. A counter. Each increase runs the action once. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
