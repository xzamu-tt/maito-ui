# Tick Outline

A document outline for React drawn as a column of small ticks, one per heading, with a gradient thumb that travels to the chosen tick.

[Live demo](https://maito.dev/components/tick-outline) · Hover interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/tick-outline.json
```

By hand: copy this folder to `components/maito/tick-outline/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { TickOutline } from "@/components/maito/tick-outline/TickOutline";

<TickOutline />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `mode` | Style | `TickOutlineMode` | `"position"` | "position", "progress" | Mark only the current tick, or tint every tick before it. One of: position, progress. |
| `section` | Section | `number` | `1` | 1–8 | Moves the thumb to this section, from 1 to 8. From 1 to 8. |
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
