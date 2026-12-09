# Exhale Progress

A segmented step progress bar for React that draws in, then lets each new step spring out in turn.

[Live demo](https://maito.dev/components/exhale-progress) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/exhale-progress.json
```

By hand: copy this folder to `components/maito/exhale-progress/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ExhaleProgress } from "@/components/maito/exhale-progress/ExhaleProgress";

<ExhaleProgress />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `done` | Done | `number` | `18` | 0–24 | Finished steps. From 0 to 24. |
| `total` | Total | `number` | `24` | 4–24 | Number of steps. From 4 to 24. |
| `label` | Label | `string` | `"Lessons"` | up to 14 characters | One or two words beside the number. Up to 14 characters. |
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
