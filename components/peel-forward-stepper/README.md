# Peel Forward Stepper

A stepper for React where one sticker marks the current step: tap or drag it and it peels up, flies to the next slot and lands with a bounce.

[Live demo](https://maito.dev/components/peel-forward-stepper) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/peel-forward-stepper.json
```

By hand: copy this folder to `components/maito/peel-forward-stepper/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { PeelForwardStepper } from "@/components/maito/peel-forward-stepper/PeelForwardStepper";

<PeelForwardStepper />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `steps` | Steps | `number` | `4` | 3–6 | How many steps the track has. From 3 to 6. |
| `start` | Start | `number` | `1` | 1–6 | The step the sticker starts on. From 1 to 6. |
| `restart` | Restart | `number` | `0` | counter, +1 per press | Send the sticker back to the start. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |
| `onStepChange` | — | `(step: number) => void` | — | — | Called with the new step number, starting at 1. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
