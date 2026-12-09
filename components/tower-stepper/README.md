# Tower Stepper

A vertical step indicator for React: one pill floor per step, a new floor lands when a step is finished, and an aurora ring marks the current one.

[Live demo](https://maito.dev/components/tower-stepper) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/tower-stepper.json
```

By hand: copy this folder to `components/maito/tower-stepper/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { TowerStepper } from "@/components/maito/tower-stepper/TowerStepper";

<TowerStepper />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `steps` | Steps | `number` | `5` | 3–7 | How many floors the tower has. From 3 to 7. |
| `step` | Current | `number` | `3` | 1–7 | The step you are on; floors up to it are built. From 1 to 7. |
| `labels` | Names | `string` | `"Account, Details, Shipping, Payment, Review, Confirm, Receipt"` | up to 80 characters | Step names, separated by commas. Up to 80 characters. |
| `advance` | Next step | `number` | `0` | counter, +1 per press | Finish the current step and land the next floor. A counter. Each increase runs the action once. |
| `onStepChange` | — | `(step: number) => void` | — | — |  |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
