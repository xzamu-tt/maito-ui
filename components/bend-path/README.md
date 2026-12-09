# Bend Path

A step progress ribbon for React that folds into a springy U-bend for each finished step and can be dragged to scrub.

[Live demo](https://maito.dev/components/bend-path) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/bend-path.json
```

By hand: copy this folder to `components/maito/bend-path/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { BendPath } from "@/components/maito/bend-path/BendPath";

<BendPath />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `step` | Done | `number` | `2` | 0–5 | How many of the five steps are finished. From 0 to 5. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
