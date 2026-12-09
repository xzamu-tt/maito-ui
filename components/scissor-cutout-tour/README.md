# Scissor Cutout

A React toggle button that scissors cut out along a dashed line, then it lifts like paper with a folded corner.

[Live demo](https://maito.dev/components/scissor-cutout-tour) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/scissor-cutout-tour.json
```

By hand: copy this folder to `components/maito/scissor-cutout-tour/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ScissorCutoutTour } from "@/components/maito/scissor-cutout-tour/ScissorCutoutTour";

<ScissorCutoutTour />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `start` | Cut | `number` | `0` | counter, +1 per press | Cut the piece out, or press it back. A counter. Each increase runs the action once. |
| `scissors` | Scissors | `boolean` | `true` | true / false | Trace the outline with scissors before the lift. True or false. |
| `title` | Label | `string` | `"Cut out"` | up to 16 characters | Text on the piece. Up to 16 characters. |
| `className` | — | `string` | — | — |  |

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
