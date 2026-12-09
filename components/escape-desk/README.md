# Escape Status Pill

A service status pill for React whose status dot hops out over the edge when the service goes down and hops back when it recovers.

[Live demo](https://maito.dev/components/escape-desk) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/escape-desk.json
```

By hand: copy this folder to `components/maito/escape-desk/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { EscapeDesk } from "@/components/maito/escape-desk/EscapeDesk";

<EscapeDesk />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `traffic` | Traffic | `number` | `55` | 0–100 | Simulated load; latency follows it. From 0 to 100. |
| `crash` | Break it | `number` | `0` | counter, +1 per press | Take the service down for a few seconds. A counter. Each increase runs the action once. |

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
