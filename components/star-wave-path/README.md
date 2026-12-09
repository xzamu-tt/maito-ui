# Star Wave Path

A React stepper drawn as a wave, with a star that rolls along it to the step you press.

[Live demo](https://maito.dev/components/star-wave-path) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/star-wave-path.json
```

By hand: copy this folder to `components/maito/star-wave-path/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { StarWavePath } from "@/components/maito/star-wave-path/StarWavePath";

<StarWavePath />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `step` | Step | `number` | `1` | 0–3 | Index of the current step. The last one completes the path. From 0 to 3. |
| `status` | Status | `"error" \| "active"` | `"active"` | "active", "error" | Error tips the star over the current step. One of: active, error. |
| `className` | — | `string` | — | — |  |
| `label` | — | `string` | `"Setup progress"` | — | Accessible name of the step list. |
| `steps` | — | `WaveStep[]` | — | — | The steps, in order. The last one is the finish line. |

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
