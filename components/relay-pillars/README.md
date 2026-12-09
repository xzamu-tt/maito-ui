# Relay Pillars

Three agent pillars for React with a baton that hops from one to the next to show who holds the task.

[Live demo](https://maito.dev/components/relay-pillars) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/relay-pillars.json
```

By hand: copy this folder to `components/maito/relay-pillars/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { RelayPillars } from "@/components/maito/relay-pillars/RelayPillars";

<RelayPillars />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `holder` | Holder | `number` | `1` | 0–2 | Agent that holds the task, starting at 0. From 0 to 2. |
| `sendBack` | Send back | `number` | `0` | counter, +1 per press | Return the task to the previous agent. A counter. Each increase runs the action once. |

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
