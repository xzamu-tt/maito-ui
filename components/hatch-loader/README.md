# Hatch Loader

A three-step progress loader for React that fills one plate with three crossing hatching passes and turns them aurora when the task is done.

[Live demo](https://maito.dev/components/hatch-loader) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/hatch-loader.json
```

By hand: copy this folder to `components/maito/hatch-loader/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { HatchLoader } from "@/components/maito/hatch-loader/HatchLoader";

<HatchLoader />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `auto` | Simulate | `boolean` | `true` | true / false | Run a simulated task on its own. True or false. |
| `value` | Progress | `number` | `1.5` | 0–3 | Progress from 0 to 3 when Simulate is off. From 0 to 3. |
| `fail` | Fail | `boolean` | `false` | true / false | Break the pass in progress. True or false. |
| `replay` | Replay | `number` | `0` | counter, +1 per press | Restarts the simulated task. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |
| `stages` | — | `[string, string, string]` | — | — | Stage names, one per pass. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
