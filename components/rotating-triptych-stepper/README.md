# Rotating Dial Stepper

A step dial for React: turn it or press it to move through five steps, with a spring turn and a rolling number.

[Live demo](https://maito.dev/components/rotating-triptych-stepper) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/rotating-triptych-stepper.json
```

By hand: copy this folder to `components/maito/rotating-triptych-stepper/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { RotatingTriptychStepper } from "@/components/maito/rotating-triptych-stepper/RotatingTriptychStepper";

<RotatingTriptychStepper />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `"compact" \| "full"` | `"full"` | "compact", "full" | Dial size. One of: compact, full. |
| `step` | Step | `number` | `1` | 0–4 | Current step, starting at 0. From 0 to 4. |
| `next` | Next | `number` | `0` | counter, +1 per press | Moves to the next step. A counter. Each increase runs the action once. |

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
