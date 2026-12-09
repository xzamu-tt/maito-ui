# Setup Checklist

A setup checklist for React as one strip of bar segments: press a step and its bars fill one by one.

[Live demo](https://maito.dev/components/setup-checklist) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/setup-checklist.json
```

By hand: copy this folder to `components/maito/setup-checklist/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { SetupChecklist } from "@/components/maito/setup-checklist/SetupChecklist";

<SetupChecklist />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `done` | Done | `number` | `2` | 0–5 | Steps done on first render. From 0 to 5. |
| `next` | Next | `number` | `0` | counter, +1 per press | Checks the next step. A counter. Each increase runs the action once. |
| `undo` | Undo | `number` | `0` | counter, +1 per press | Unchecks the last checked step. A counter. Each increase runs the action once. |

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
