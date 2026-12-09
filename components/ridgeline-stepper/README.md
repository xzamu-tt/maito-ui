# Ridgeline Stepper

A step indicator for React drawn as one ridge line: a marker walks the crest to the current peak, which fills with an aurora gradient.

[Live demo](https://maito.dev/components/ridgeline-stepper) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/ridgeline-stepper.json
```

By hand: copy this folder to `components/maito/ridgeline-stepper/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { RidgelineStepper } from "@/components/maito/ridgeline-stepper/RidgelineStepper";

<RidgelineStepper />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `steps` | Steps | `number` | `5` | 3–7 | How many peaks in the range. From 3 to 7. |
| `step` | Current | `number` | `3` | 1–7 | Which peak holds the light. From 1 to 7. |
| `labels` | — | `string[]` | — | — | One short name per step. |
| `onStepChange` | — | `(step: number) => void` | — | — | Called with the new 1-based step. |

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
