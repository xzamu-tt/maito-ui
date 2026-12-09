# Relay River

A stepper for React where one baton rides a wavy track from stop to stop on a spring.

[Live demo](https://maito.dev/components/relay-river) · Drag interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/relay-river.json
```

By hand: copy this folder to `components/maito/relay-river/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { RelayRiver } from "@/components/maito/relay-river/RelayRiver";

<RelayRiver />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `stages` | Stops | `number` | `5` | 3–6 | How many stops the track has. From 3 to 6. |
| `step` | Stop | `number` | `3` | 1–6 | Which stop holds the baton now, starting at 1. From 1 to 6. |
| `advance` | Pass on | `number` | `0` | counter, +1 per press | Pass the baton to the next stop. A counter. Each increase runs the action once. |
| `label` | Task | `string` | `"Contract"` | up to 16 characters | Name of the task; its first letter is on the baton. Up to 16 characters. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink-2` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
