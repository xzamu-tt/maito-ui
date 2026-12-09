# Floor Glow

A status card for React whose unread count pools as a purple glow on the floor below it and lifts back into the card when you read it.

[Live demo](https://maito.dev/components/floor-glow) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/floor-glow.json
```

By hand: copy this folder to `components/maito/floor-glow/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { FloorGlow } from "@/components/maito/floor-glow/FloorGlow";

<FloorGlow />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `preset` | State | `"calm" \| "busy" \| "incident"` | `"busy"` | "calm", "busy", "incident" | Starting unread count. One of: calm, busy, incident. |
| `add` | New event | `number` | `0` | counter, +1 per press | Add one unread item. A counter. Each increase runs the action once. |
| `resolve` | Resolve | `number` | `0` | counter, +1 per press | Clear one unread item. A counter. Each increase runs the action once. |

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
