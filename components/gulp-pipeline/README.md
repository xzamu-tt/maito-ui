# Gulp Pipeline

A job queue for React where pods slide through a pipe in three stops and a round counter gulps each one as it finishes.

[Live demo](https://maito.dev/components/gulp-pipeline) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/gulp-pipeline.json
```

By hand: copy this folder to `components/maito/gulp-pipeline/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { GulpPipeline } from "@/components/maito/gulp-pipeline/GulpPipeline";

<GulpPipeline />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `jobs` | Jobs | `number` | `4` | 1–8 | Jobs in the queue when it starts. From 1 to 8. |
| `add` | Add job | `number` | `0` | counter, +1 per press | Send one more job down the pipe. A counter. Each increase runs the action once. |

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
