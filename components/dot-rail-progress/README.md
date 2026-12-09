# Dot Rail Progress

A step progress rail for React: a row of dots on a thin line, where the line and dots fill up to the step you press.

[Live demo](https://maito.dev/components/dot-rail-progress) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/dot-rail-progress.json
```

By hand: copy this folder to `components/maito/dot-rail-progress/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { DotRailProgress } from "@/components/maito/dot-rail-progress/DotRailProgress";

<DotRailProgress />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `steps` | Steps | `number` | `6` | 2–12 | Number of steps on the rail. From 2 to 12. |
| `done` | Done | `number` | `3` | 0–12 | Steps finished so far. From 0 to 12. |
| `className` | — | `string` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
