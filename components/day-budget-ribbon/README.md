# Day Budget Ribbon

A day drawn for React as one ribbon of 96 quarter-hour cells, where the logged run under the pointer springs up and shows its times.

[Live demo](https://maito.dev/components/day-budget-ribbon) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/day-budget-ribbon.json
```

By hand: copy this folder to `components/maito/day-budget-ribbon/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { DayBudgetRibbon } from "@/components/maito/day-budget-ribbon/DayBudgetRibbon";

<DayBudgetRibbon />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `goal` | Goal | `number` | `8` | 1–12 | Daily goal in hours. From 1 to 12. |
| `now` | Now | `number` | `14.5` | 6–23.5 | Current time of day in hours. From 6 to 23.5. |
| `add` | Add | `number` | `0` | counter, +1 per press | Log 15 more minutes. A counter. Each increase runs the action once. |
| `remove` | Remove | `number` | `0` | counter, +1 per press | Remove the last 15 minutes. A counter. Each increase runs the action once. |
| `logged` | — | `LoggedRun[]` | — | — | Time already logged, as [first 15-minute cell, number of cells] runs. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
