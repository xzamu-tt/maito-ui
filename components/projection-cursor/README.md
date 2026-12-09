# Projection Cursor

An agent cursor for React that winds up, glides to a button and focuses an outline around it before it presses.

[Live demo](https://maito.dev/components/projection-cursor) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/projection-cursor.json
```

By hand: copy this folder to `components/maito/projection-cursor/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { ProjectionCursor } from "@/components/maito/projection-cursor/ProjectionCursor";

<ProjectionCursor />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `ProjectionCursorSize` | `"ring"` | "ring", "compact" | Full ring or a smaller one. One of: ring, compact. |
| `name` | Name | `string` | `"Agent"` | up to 16 characters | Name on the plate. Up to 16 characters. |
| `paused` | Paused | `boolean` | `false` | true / false | Stop the agent and lock the ring. True or false. |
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
