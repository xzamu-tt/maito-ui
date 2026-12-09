# Stage Circuit

A stage stepper for React: numbered dots on a thin line, where finishing a stage sends a charge down the line and the next dot springs into an aurora ring.

[Live demo](https://maito.dev/components/stage-circuit) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/stage-circuit.json
```

By hand: copy this folder to `components/maito/stage-circuit/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { StageCircuit } from "@/components/maito/stage-circuit/StageCircuit";

<StageCircuit />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `flow` | Example | `"deploy" \| "order"` | `"deploy"` | "deploy", "order" | Which example pipeline to show. One of: deploy, order. |
| `stage` | Stage | `number` | `2` | 0–5 | Stages already done; the next one is active. From 0 to 5. |
| `advance` | Advance | `number` | `0` | counter, +1 per press | Complete the active stage. A counter. Each increase runs the action once. |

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
