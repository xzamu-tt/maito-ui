# Syllable Progress

A multi-step progress indicator for React where the task's verb fills with ink one syllable per step and ends as its past form.

[Live demo](https://maito.dev/components/syllable-progress) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/syllable-progress.json
```

By hand: copy this folder to `components/maito/syllable-progress/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { SyllableProgress } from "@/components/maito/syllable-progress/SyllableProgress";

<SyllableProgress />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `task` | Task | `"deploy" \| "publish" \| "upload"` | `"publish"` | "publish", "upload", "deploy" | Which simulated task to run. One of: publish, upload, deploy. |
| `run` | Run | `number` | `0` | counter, +1 per press | Starts the task from the first step. A counter. Each increase runs the action once. |
| `fail` | Fail | `number` | `0` | counter, +1 per press | Makes the current step fail. A counter. Each increase runs the action once. |
| `className` | — | `string` | — | — |  |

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
