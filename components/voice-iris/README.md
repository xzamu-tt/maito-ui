# Voice Iris

A voice button for React drawn as an iris of 32 white pleats that takes an aurora tint, ripples while listening, closes while thinking and opens with a bounce.

[Live demo](https://maito.dev/components/voice-iris) · Press interaction

## Usage

With the shadcn CLI:

```sh
npx shadcn@latest add https://maito.dev/r/voice-iris.json
```

By hand: copy this folder to `components/maito/voice-iris/` in your project and copy `tokens.css` next to it.

No package to install besides React.

```tsx
import { VoiceIris } from "@/components/maito/voice-iris/VoiceIris";

<VoiceIris />
```

## Props

| Prop | Control | Type | Default | Range or options | Description |
|---|---|---|---|---|---|
| `size` | Size | `"inline" \| "large" \| "medium"` | `"large"` | "large", "medium", "inline" | Size of the iris button. One of: large, medium, inline. |
| `talk` | Talk | `number` | `0` | counter, +1 per press | Starts or stops listening. A counter. Each increase runs the action once. |
| `cancel` | Cancel | `number` | `0` | counter, +1 per press | Returns to ready. A counter. Each increase runs the action once. |

## Tokens

- `--maito-accent` (see [tokens.css](../../tokens.css))
- `--maito-haze` (see [tokens.css](../../tokens.css))
- `--maito-indigo` (see [tokens.css](../../tokens.css))
- `--maito-ink` (see [tokens.css](../../tokens.css))
- `--maito-line` (see [tokens.css](../../tokens.css))
- `--maito-mist` (see [tokens.css](../../tokens.css))
- `--maito-orchid` (see [tokens.css](../../tokens.css))
- `--maito-surface` (see [tokens.css](../../tokens.css))

---

MIT license. More at [maito.dev](https://maito.dev).
