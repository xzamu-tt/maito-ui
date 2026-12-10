# Vogue Frame Tour

A product tour marker for React where two gradient corner brackets frame one toolbar button and leap to the next one in a three-beat pose.

[Live demo](https://maito.dev/components/vogue-frame-tour) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/vogue-frame-tour.json
```

By hand: copy this folder to `components/maito/vogue-frame-tour/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { VogueFrameTour } from "@/components/maito/vogue-frame-tour/VogueFrameTour";

<VogueFrameTour />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `steps` | Steps | `number` | `5` | 2–5 | How many buttons the frame visits. From 2 to 5. |
| `tilt` | Pose | `number` | `8` | 0–16 | How far the brackets lean, in degrees. From 0 to 16. |
| `restart` | Restart | `number` | `0` | counter, +1 per press | Go back to the first button. A counter. Each increase runs the action once. |
| `ariaLabel` | — | `string` | `"Product tour"` | — |  |
| `className` | — | `string` | — | — |  |
| `onStepChange` | — | `(step: number) => void` | — | — | Called with the new step index. |
| `stops` | — | `string[]` | — | — | Names of the targets, in order; the first five carry the built-in icons. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
