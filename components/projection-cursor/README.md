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
| `doneLabel` | — | `string` | `"Sent"` | — | Label the button shows once pressed. |
| `label` | — | `string` | `"Send"` | — | Label on the target button. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-accent-2` (see [tokens.css](../../tokens.css))
- `--maito-bg` (see [tokens.css](../../tokens.css))
- `--maito-border` (see [tokens.css](../../tokens.css))
- `--maito-fg` (see [tokens.css](../../tokens.css))
- `--maito-muted` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
