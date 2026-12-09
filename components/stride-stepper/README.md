# Stride Stepper

A step indicator for React where the current step is a labeled pill that crouches, hops to the step you press and lands with a spring.

[Live demo](https://maito.dev/components/stride-stepper) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/stride-stepper.json
```

By hand: copy this folder to `components/maito/stride-stepper/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { StrideStepper } from "@/components/maito/stride-stepper/StrideStepper";

<StrideStepper />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `step` | Step | `number` | `4` | 1–6 | The current step, from the first to the last. From 1 to 6. |
| `className` | — | `string` | — | — |  |
| `onStepChange` | — | `(step: number) => void` | — | — | Called with the new 1-based step when a step is chosen. |
| `steps` | — | `string[]` | — | — | Step names, at least two. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
