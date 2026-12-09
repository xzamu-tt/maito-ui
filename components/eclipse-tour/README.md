# Eclipse Tour

A step indicator for React whose aurora ring leans back, rolls to the chosen step and settles around it.

[Live demo](https://maito.dev/components/eclipse-tour) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/eclipse-tour.json
```

By hand: copy this folder to `components/maito/eclipse-tour/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { EclipseTour } from "@/components/maito/eclipse-tour/EclipseTour";

<EclipseTour />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `shape` | Shape | `EclipseShape` | `"box"` | "box", "round" | Rounded box or circle around the step. One of: box, round. |
| `step` | Step | `number` | `0` | 0–4 | Index of the current step, starting at 0. From 0 to 4. |
| `padding` | Padding | `number` | `6` | 2–10 | Space between the step and the ring. From 2 to 10. |
| `open` | Open | `boolean` | `true` | true / false | Shows the ring around the current step. True or false. |
| `className` | — | `string` | — | — |  |
| `onStepChange` | — | `(index: number) => void` | — | — |  |
| `steps` | — | `TourStep[]` | — | — |  |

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
