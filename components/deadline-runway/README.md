# Deadline Runway

A deadline list for React where each task is a pill on a runway: near deadlines sit large at the front and far ones shrink toward the horizon.

[Live demo](https://maito.dev/components/deadline-runway) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/deadline-runway.json
```

By hand: copy this folder to `components/maito/deadline-runway/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { DeadlineRunway } from "@/components/maito/deadline-runway/DeadlineRunway";

<DeadlineRunway />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `span` | Span | `"all" \| "next"` | `"all"` | "all", "next" | Every task, or only the next three on a short runway. One of: all, next. |
| `shift` | Clock | `number` | `0` | -12–48 | Moves the clock forward or back, in hours. From -12 to 48. |
| `labels` | Labels | `boolean` | `true` | true / false | Names and times on the near pills. True or false. |
| `className` | — | `string` | — | — |  |
| `onComplete` | — | `(index: number) => void` | — | — | Called with the task index when a task is completed. |
| `tasks` | — | `RunwayTask[]` | — | — |  |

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
